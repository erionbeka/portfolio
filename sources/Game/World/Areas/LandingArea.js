import * as THREE from 'three/webgpu'
import { FontLoader } from 'three/addons/loaders/FontLoader.js'
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js'
import helvetikerBold from '../../../data/helvetiker_bold.typeface.json'
import { color, float, Fn, instancedArray, mix, normalWorld, positionGeometry, step, texture, uniform, uv, vec2, vec3, vec4 } from 'three/tsl'
import { Inputs } from '../../Inputs/Inputs.js'
import { InteractivePoints } from '../../InteractivePoints.js'
import { Area } from './Area.js'
import gsap from 'gsap'
import { MeshDefaultMaterial } from '../../Materials/MeshDefaultMaterial.js'

export class LandingArea extends Area
{
    constructor(model)
    {
        super(model)

        this.localTime = uniform(0)

        this.setLetters()
        this.setKiosk()
        this.setControls()
        this.setBonfire()
        this.setAchievement()
    }

    setLetters()
    {
        const references = this.references.items.get('letters')

        if(!references?.length)
            return

        // Keep the original creator's object lifecycle: the replacement title
        // is registered with Game.Objects and Rapier, not attached as a loose
        // decorative mesh. The old imported letters are disabled first.
        this.model.updateWorldMatrix(true, true)

        const positions = []
        for(const reference of references)
        {
            const object = reference.userData.object
            const physical = object?.physical
            const visual = object?.visual?.object3D

            reference.visible = false
            if(visual)
                visual.visible = false

            if(physical?.body)
            {
                physical.body.setLinvel({ x: 0, y: 0, z: 0 }, false)
                physical.body.setAngvel({ x: 0, y: 0, z: 0 }, false)
                physical.body.setEnabled(false)
            }

            positions.push(reference.getWorldPosition(new THREE.Vector3()))
        }

        const center = new THREE.Vector3()
        for(const position of positions)
            center.add(position)
        center.divideScalar(positions.length)

        const direction = positions[positions.length - 1].clone().sub(positions[0])
        const title = new THREE.Group()
        title.name = 'Erion Beka'
        title.position.copy(center)
        title.rotation.y = Math.atan2(-direction.z, direction.x)

        const font = new FontLoader().parse(helvetikerBold)
        const geometry = new TextGeometry('ERION BEKA',
        {
            font,
            size: 1.35,
            depth: 0.32,
            curveSegments: 8,
            bevelEnabled: true,
            bevelThickness: 0.045,
            bevelSize: 0.025,
            bevelSegments: 3
        })
        geometry.computeBoundingBox()
        geometry.center()
        geometry.computeBoundingBox()

        // Use the same warm-to-neon palette already present in the world.
        const bounds = geometry.boundingBox
        const width = Math.max(bounds.max.x - bounds.min.x, 0.0001)
        const palette = [
            new THREE.Color('#ffb646'),
            new THREE.Color('#ff347e'),
            new THREE.Color('#454bbc'),
            new THREE.Color('#91f0ff')
        ]
        const positionAttribute = geometry.getAttribute('position')
        const colors = new Float32Array(positionAttribute.count * 3)

        for(let i = 0; i < positionAttribute.count; i++)
        {
            const progress = THREE.MathUtils.clamp(
                (positionAttribute.getX(i) - bounds.min.x) / width,
                0,
                1
            )
            const scaled = progress * (palette.length - 1)
            const index = Math.min(Math.floor(scaled), palette.length - 2)
            const tint = palette[index].clone().lerp(palette[index + 1], scaled - index)
            colors[i * 3 + 0] = tint.r
            colors[i * 3 + 1] = tint.g
            colors[i * 3 + 2] = tint.b
        }

        geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))

        const material = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            vertexColors: true,
            metalness: 0.42,
            roughness: 0.3,
            emissive: 0x27104f,
            emissiveIntensity: 0.2
        })
        const mesh = new THREE.Mesh(geometry, material)
        mesh.castShadow = true
        mesh.receiveShadow = true
        title.add(mesh)

        // Register the complete title through the game's object manager. This
        // gives it the same visual/physical pairing and lifecycle as imported
        // world props, with a fixed Rapier collider matching the beveled text.
        const depth = Math.max(bounds.max.z - bounds.min.z, 0.08)
        this.nameTitleObject = this.game.objects.add(
            {
                model: title,
                updateMaterials: false
            },
            {
                type: 'fixed',
                position: center,
                rotation: title.quaternion,
                sleeping: true,
                colliders: [
                    {
                        shape: 'cuboid',
                        parameters: [
                            width * 0.5,
                            (bounds.max.y - bounds.min.y) * 0.5,
                            depth * 0.5
                        ]
                    }
                ]
            }
        )
        this.nameTitle = title
    }
    setKiosk()
    {
        // Interactive point
        const interactivePoint = this.game.interactivePoints.create(
            this.references.items.get('kioskInteractivePoint')[0].position,
            'Map',
            InteractivePoints.ALIGN_RIGHT,
            InteractivePoints.STATE_CONCEALED,
            () =>
            {
                this.game.inputs.interactiveButtons.clearItems()
                this.game.modals.open('map')
                // interactivePoint.hide()
            },
            () =>
            {
                this.game.inputs.interactiveButtons.addItems(['interact'])
            },
            () =>
            {
                this.game.inputs.interactiveButtons.removeItems(['interact'])
            },
            () =>
            {
                this.game.inputs.interactiveButtons.removeItems(['interact'])
            }
        )

        // this.game.map.items.get('map').events.on('close', () =>
        // {
        //     interactivePoint.show()
        // })
    }

    setControls()
    {
        // Interactive point
        const interactivePoint = this.game.interactivePoints.create(
            this.references.items.get('controlsInteractivePoint')[0].position,
            'Controls',
            InteractivePoints.ALIGN_RIGHT,
            InteractivePoints.STATE_CONCEALED,
            () =>
            {
                this.game.inputs.interactiveButtons.clearItems()
                this.game.menu.open('controls')
                interactivePoint.hide()
            },
            () =>
            {
                this.game.inputs.interactiveButtons.addItems(['interact'])
            },
            () =>
            {
                this.game.inputs.interactiveButtons.removeItems(['interact'])
            },
            () =>
            {
                this.game.inputs.interactiveButtons.removeItems(['interact'])
            }
        )

        // Menu instance
        const menuInstance = this.game.menu.items.get('controls')

        menuInstance.events.on('close', () =>
        {
            interactivePoint.show()
        })

        menuInstance.events.on('open', () =>
        {
            if(this.game.inputs.mode === Inputs.MODE_GAMEPAD)
                menuInstance.tabs.goTo('gamepad')
            else if(this.game.inputs.mode === Inputs.MODE_MOUSEKEYBOARD)
                menuInstance.tabs.goTo('mouse-keyboard')
            else if(this.game.inputs.mode === Inputs.MODE_TOUCH)
                menuInstance.tabs.goTo('touch')
        })
    }

    setBonfire()
    {
        const position = this.references.items.get('bonfireHashes')[0].position

        // Particles
        let particles = null
        {
            const emissiveMaterial = this.game.materials.getFromName('emissiveOrangeRadialGradient')
    
            const count = 30
            const elevation = uniform(5)
            const positions = new Float32Array(count * 3)
            const scales = new Float32Array(count)
    
    
            for(let i = 0; i < count; i++)
            {
                const i3 = i * 3
    
                const angle = Math.PI * 2 * Math.random()
                const radius = Math.pow(Math.random(), 1.5) * 1
                positions[i3 + 0] = Math.cos(angle) * radius
                positions[i3 + 1] = Math.random()
                positions[i3 + 2] = Math.sin(angle) * radius
    
                scales[i] = 0.02 + Math.random() * 0.06
            }
            
            const positionAttribute = instancedArray(positions, 'vec3').toAttribute()
            const scaleAttribute = instancedArray(scales, 'float').toAttribute()
    
            const material = new THREE.SpriteNodeMaterial()
            material.outputNode = emissiveMaterial.outputNode
    
            const progress = float(0).toVar()
    
            material.positionNode = Fn(() =>
            {
                const newPosition = positionAttribute.toVar()
                progress.assign(newPosition.y.add(this.localTime.mul(newPosition.y)).fract())
    
                newPosition.y.assign(progress.mul(elevation))
                newPosition.xz.addAssign(this.game.wind.direction.mul(progress))
    
                const progressHide = step(0.8, progress).mul(100)
                newPosition.y.addAssign(progressHide)
                
                return newPosition
            })()
            material.scaleNode = Fn(() =>
            {
                const progressScale = progress.remapClamp(0.5, 1, 1, 0)
                return scaleAttribute.mul(progressScale)
            })()
    
            const geometry = new THREE.CircleGeometry(0.5, 8)
    
            particles = new THREE.Mesh(geometry, material)
            particles.visible = false
            particles.position.copy(position)
            particles.count = count
            this.game.scene.add(particles)
        }

        // Hashes
        {
            const alphaNode = Fn(() =>
            {
                const baseUv = uv(1)
                const distanceToCenter = baseUv.sub(0.5).length()
    
                const voronoi = texture(
                    this.game.noises.voronoi,
                    baseUv
                ).g
    
                voronoi.subAssign(distanceToCenter.remap(0, 0.5, 0.3, 0))
    
                return voronoi
            })()
    
            const material = new MeshDefaultMaterial({
                colorNode: color(0x6F6A87),
                alphaNode: alphaNode,
                hasWater: false,
                hasLightBounce: false
            })
    
            const mesh = this.references.items.get('bonfireHashes')[0]
            mesh.material = material
        }

        // Burn
        const burn = this.references.items.get('bonfireBurn')[0]
        burn.visible = false

        // Interactive point
        this.game.interactivePoints.create(
            this.references.items.get('bonfireInteractivePoint')[0].position,
            'Res(e)t',
            InteractivePoints.ALIGN_RIGHT,
            InteractivePoints.STATE_CONCEALED,
            () =>
            {
                this.game.reset()

                gsap.delayedCall(2, () =>
                {
                    // Bonfire
                    particles.visible = true
                    burn.visible = true
                    this.game.ticker.wait(2, () =>
                    {
                        particles.geometry.boundingSphere.center.y = 2
                        particles.geometry.boundingSphere.radius = 2
                    })

                    // Sound
                    this.game.audio.groups.get('campfire').items[0].positions.push(position)
                })
            },
            () =>
            {
                this.game.inputs.interactiveButtons.addItems(['interact'])
            },
            () =>
            {
                this.game.inputs.interactiveButtons.removeItems(['interact'])
            },
            () =>
            {
                this.game.inputs.interactiveButtons.removeItems(['interact'])
            }
        )
    }

    setAchievement()
    {
        this.events.on('boundingIn', () =>
        {
            this.game.achievements.setProgress('areas', 'landing')
        })
        this.events.on('boundingOut', () =>
        {
            this.game.achievements.setProgress('landingLeave', 1)
        })
    }

    update()
    {
        this.localTime.value += this.game.ticker.deltaScaled * 0.1
    }
}