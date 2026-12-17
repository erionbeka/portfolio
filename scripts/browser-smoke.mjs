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

    page.on('pageerror', error => runtimeErrors.push(error.message))
    page.on('console', message =>
    {
        if(message.type() === 'error' && /drawIndexed|WebGL|WebGPU/i.test(message.text()))
            runtimeErrors.push(message.text())
    })

    await page.goto('http://127.0.0.1:5173/', { waitUntil: 'domcontentloaded' })
    await page.waitForFunction(() => window.game?.reveal?.step === 0, null, { timeout: 120000 })

    const backend = await page.evaluate(() =>
        window.game.rendering.renderer.backend.constructor.name
    )

    if(!/WebGL/i.test(backend))
        throw new Error(`Expected WebGL backend, received ${backend}`)

    // Reveal step 0 is set before the intro-circle animation finishes. The
    // actual start action is registered only inside that animation callback.
    // Wait for the action before pressing Enter so the test cannot race it.
    await page.waitForFunction(() => window.game?.inputs?.actions?.has('introStart'), null, { timeout: 30000 })
    await page.waitForTimeout(300)
    // Drive the same input action that the keyboard adapter emits. This avoids
    // headless-browser focus differences while still exercising Reveal's real
    // introStart event listener and transition sequence.
    await page.evaluate(() => window.game.inputs.start('Keyboard.Enter'))
    await page.waitForFunction(() => window.game?.reveal?.step === 1, null, { timeout: 10000 })

    try
    {
        await page.waitForFunction(() => window.game?.reveal?.step === 2, null, { timeout: 30000 })
    }
    catch(error)
    {
        const diagnostics = await page.evaluate(() =>
        {
            const game = window.game
            return {
                revealStep: game?.reveal?.step,
                tickerElapsed: game?.ticker?.elapsed,
                tickerDelta: game?.ticker?.delta,
                qualityLevel: game?.quality?.level,
                pixelRatio: game?.viewport?.pixelRatio,
                documentVisibility: document.visibilityState,
                animationFrameCount: window.__portfolioAnimationFrames || 0,
                zoomBaseRatio: game?.view?.zoom?.baseRatio,
                zoomSmoothedRatio: game?.view?.zoom?.smoothedRatio,
                zoomRatio: game?.view?.zoom?.ratio,
                worldStep: game?.world?.step,
                canvas: {
                    width: game?.canvasElement?.width,
                    height: game?.canvasElement?.height
                }
            }
        })
        throw new Error(`Intro transition stalled. Diagnostics: ${JSON.stringify(diagnostics)}. Runtime errors: ${runtimeErrors.join(' | ')}. Original: ${error.message}`)
    }

    const scene = await page.evaluate(() => ({
        children: window.game.scene.children.length,
        canvasWidth: window.game.canvasElement.width,
        canvasHeight: window.game.canvasElement.height,
        qualityLevel: window.game.quality.level,
        pixelRatio: window.game.viewport.pixelRatio,
        erionTitle: (() =>
        {
            const title = window.game.scene.getObjectByName('Erion Beka')
            const mesh = title?.children?.[0]
            const geometry = mesh?.geometry
            const bounds = geometry?.boundingBox
            const positions = geometry?.getAttribute('position')
            const colors = geometry?.getAttribute('color')
            let leftColor = null
            let rightColor = null
            if(positions && colors)
            {
                let leftX = Infinity
                let rightX = -Infinity
                for(let i = 0; i < positions.count; i++)
                {
                    const x = positions.getX(i)
                    if(x < leftX)
                    {
                        leftX = x
                        leftColor = [colors.getX(i), colors.getY(i), colors.getZ(i)]
                    }
                    if(x > rightX)
                    {
                        rightX = x
                        rightColor = [colors.getX(i), colors.getY(i), colors.getZ(i)]
                    }
                }
            }
            const colorDifference = leftColor && rightColor
                ? Math.hypot(...leftColor.map((value, index) => value - rightColor[index]))
                : 0
            return Boolean(
                title?.visible &&
                mesh?.visible &&
                bounds &&
                bounds.max.x > bounds.min.x &&
                bounds.max.y > bounds.min.y &&
                mesh.material?.vertexColors === true &&
                colors?.count === positions?.count &&
                title.userData.object?.physical?.type === 'fixed' &&
                title.userData.object.physical.body.isEnabled() &&
                title.userData.object.physical.colliders.length === 1 &&
                colorDifference > 0.2 &&
                Number.isFinite(title.position.x) &&
                Number.isFinite(title.position.y) &&
                Number.isFinite(title.position.z)
            )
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
