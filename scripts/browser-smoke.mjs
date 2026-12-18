import { spawn } from 'node:child_process'
import { chromium } from 'playwright'
import projectsData from '../sources/data/projects.js'

const server = spawn('npm', ['run', 'dev', '--', '--host', '127.0.0.1', '--strictPort'], {
    env: { ...process.env, VITE_GAME_PUBLIC: 'true' },
    stdio: 'inherit',
    shell: process.platform === 'win32'
})

let browser

const expectedProjects = ['Playground Life', 'Nexio Tech', 'IT Operations']
if(expectedProjects.some(title => !projectsData.some(project => project.title === title)))
    throw new Error('Portfolio project data is missing an expected real project')
if(projectsData.some(project => project.url === 'https://github.com/erionbeka'))
    throw new Error('A generic GitHub profile must not be presented as a project URL')

try
{
    const deadline = Date.now() + 30000
    let ready = false

    while(Date.now() < deadline)
    {
        try
        {
            const response = await fetch('http://127.0.0.1:5173/')
            if(response.ok)
            {
                ready = true
                break
            }
        }
        catch
        {
            await new Promise(resolve => setTimeout(resolve, 250))
        }
    }

    if(!ready)
        throw new Error('Vite did not become ready on port 5173')

    browser = await chromium.launch({
        headless: true,
        args: [
            '--enable-webgl',
            '--use-gl=angle',
            '--use-angle=swiftshader',
            '--enable-unsafe-swiftshader'
        ]
    })

    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
    const runtimeErrors = []

    await page.addInitScript(() =>
    {
        window.__portfolioAnimationFrames = 0
        const countFrame = () =>
        {
            window.__portfolioAnimationFrames++
            requestAnimationFrame(countFrame)
        }
        requestAnimationFrame(countFrame)
    })

    page.on('pageerror', error => runtimeErrors.push(`pageerror: ${error.stack || error.message}`))
    page.on('console', message =>
    {
        if(message.type() === 'error')
            runtimeErrors.push(`console: ${message.text()}`)
    })

    // The game already supports #skip for its intro. Use it in CI so the test
    // exercises the real reveal sequence without racing a synthetic keyboard input.
    // The speed multiplier also keeps software-rendered CI runs deterministic.
    await page.goto('http://127.0.0.1:5173/#skip', { waitUntil: 'domcontentloaded' })
    try
    {
        await page.waitForFunction(() => window.game?.reveal?.step === 0, null, { timeout: 30000 })
    }
    catch(error)
    {
        const startup = await page.evaluate(() => ({
            gameExists: Boolean(window.game),
            revealStep: window.game?.reveal?.step ?? null,
            bodyText: document.body.innerText.slice(0, 1200),
            canvasCount: document.querySelectorAll('canvas').length
        }))
        throw new Error(`Game failed to reach initial reveal state: ${JSON.stringify(startup)}\\nBrowser diagnostics:\\n${runtimeErrors.join('\\n')}\\n${error.message}`)
    }

    const backend = await page.evaluate(() =>
        window.game.rendering.renderer.backend.constructor.name
    )

    if(!/WebGL/i.test(backend))
        throw new Error(`Expected WebGL backend, received ${backend}`)

    // #skip uses the game's own supported fast-intro path; wait for its real
    // GSAP transition and world activation rather than faking reveal state.
    await page.waitForFunction(() => window.game?.reveal?.step === 2, null, { timeout: 90000 })

    const scene = await page.evaluate(() => ({
        children: window.game.scene.children.length,
        canvasWidth: window.game.canvasElement.width,
        canvasHeight: window.game.canvasElement.height,
        qualityLevel: window.game.quality.level,
        pixelRatio: window.game.viewport.pixelRatio,
        erionTitle: (() =>
        {
            const title = window.game.scene.getObjectByName('Erion Beka')
            const erion = title?.children?.find(child => child.name === 'ERION')
            const beka = title?.children?.find(child => child.name === 'BEKA')
            const erionBack = title?.children?.find(child => child.name === 'ERION (reverse face)')
            const bekaBack = title?.children?.find(child => child.name === 'BEKA (reverse face)')
            const plate = title?.children?.find(child => child.geometry?.type === 'RoundedBoxGeometry')
            plate?.geometry?.computeBoundingBox()
            const bounds = plate?.geometry?.boundingBox
            const physics = title?.userData?.object?.physical
            const checks = {
                titleFound: Boolean(title),
                titleVisible: Boolean(title?.visible),
                erionMesh: Boolean(erion?.isMesh),
                bekaMesh: Boolean(beka?.isMesh),
                erionBackMesh: Boolean(erionBack?.isMesh),
                bekaBackMesh: Boolean(bekaBack?.isMesh),
                erionExtrude: Boolean(erion?.geometry?.isExtrudeGeometry),
                bekaExtrude: Boolean(beka?.geometry?.isExtrudeGeometry),
                backFacePositions: Boolean(erionBack?.position.z < 0 && bekaBack?.position.z < 0),
                frontFacePositions: Boolean(erion?.position.z > 0 && beka?.position.z > 0),
                reverseRotation: Boolean(erionBack && Math.abs(Math.abs(erionBack.rotation.y) - Math.PI) < 0.001),
                plateFound: Boolean(plate),
                plateBounds: Boolean(bounds && bounds.max.x > bounds.min.x && bounds.max.y > bounds.min.y),
                physicsFixed: physics?.type === 'fixed',
                physicsEnabled: Boolean(physics?.body?.isEnabled()),
                oneCollider: physics?.colliders?.length === 1,
                finitePosition: Boolean(title && Number.isFinite(title.position.x) && Number.isFinite(title.position.y) && Number.isFinite(title.position.z)),
                childNames: title?.children?.map(child => child.name) ?? []
            }
            return checks
        })(),
        originalLettersHidden: window.game.world.areas.landing.references.items.get('letters').every(reference =>
        {
            const object = reference.userData.object
            return !reference.visible && (!object?.visual?.object3D || !object.visual.object3D.visible) &&
                (!object?.physical?.body || !object.physical.body.isEnabled())
        })
    }))

    if(
        scene.children < 1 ||
        scene.canvasWidth < 1 ||
        scene.canvasHeight < 1 ||
        !scene.erionTitle ||
        !scene.originalLettersHidden ||
        scene.qualityLevel !== 1 ||
        scene.pixelRatio > 1
    )
        throw new Error(`Scene did not initialize correctly: ${JSON.stringify(scene)}`)

    if(runtimeErrors.length)
        throw new Error(`Browser runtime errors:\n${runtimeErrors.join('\n')}`)

    console.log(`Browser smoke test passed: ${backend}; reveal step 2; ${scene.children} scene objects; canvas ${scene.canvasWidth}x${scene.canvasHeight}`)
}
finally
{
    if(browser)
        await browser.close()

    server.kill('SIGTERM')
}
