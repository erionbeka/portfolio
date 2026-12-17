import * as THREE from 'three/webgpu'
import { FontLoader } from 'three/addons/loaders/FontLoader.js'
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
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

        // The authored Blender scene still defines the name's location and
        // orientation. Replace the old creator lettering with an original,
        // environment-integrated name sculpture at that exact anchor.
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
        const makeLine = (value, y, material) =>
        {
            const geometry = new TextGeometry(value,
            {
                font,
                size: 1.12,
                depth: 0.24,
                curveSegments: 12,
                bevelEnabled: true,
                bevelThickness: 0.065,
                bevelSize: 0.035,
                bevelSegments: 4
            })
            geometry.computeBoundingBox()
            geometry.center()
            const mesh = new THREE.Mesh(geometry, material)
            mesh.name = value
            mesh.position.set(0, y, 0.34)
            mesh.castShadow = true
            mesh.receiveShadow = true
            title.add(mesh)
            return geometry
        }

        // Two deliberately composed lines read as a designed object rather
        // than a long strip of generated text.
        const faceMaterial = new THREE.MeshStandardMaterial({
            color: '#f4e6cf',
            metalness: 0.48,
            roughness: 0.27
        })
        const accentMaterial = new THREE.MeshStandardMaterial({
            color: '#ff9b68',
            metalness: 0.52,
            roughness: 0.24,
            emissive: '#6b241e',
            emissiveIntensity: 0.16
        })
        const textWidth = Math.max(
            firstLine.boundingBox.max.x - firstLine.boundingBox.min.x,
            secondLine.boundingBox.max.x - secondLine.boundingBox.min.x
        )
        const plateWidth = textWidth + 1.45
        const plateHeight = 2.9
        const plateDepth = 0.48

        const plateMaterial = new MeshDefaultMaterial({
            colorNode: color('#292640'),
            hasWater: false,
            hasLightBounce: true,
            hasFog: true,
            hasReveal: true
        })
        const plate = new THREE.Mesh(
            new RoundedBoxGeometry(plateWidth, plateHeight, plateDepth, 6, 0.16),
            plateMaterial
        )
        plate.castShadow = true
        plate.receiveShadow = true
        title.add(plate)

        // A recessed-looking face, warm/cool edge rails and four machined
        // fasteners give the lettering a physical, crafted housing.
        const inset = new THREE.Mesh(
            new RoundedBoxGeometry(plateWidth - 0.18, plateHeight - 0.18, 0.12, 5, 0.12),
            new MeshDefaultMaterial({
                colorNode: color('#34314f'),
                hasWater: false,
                hasLightBounce: true,
                hasFog: true,
                hasReveal: true
            })
        )
        inset.position.z = 0.245
        inset.receiveShadow = true
        title.add(inset)

        // The imported scene's heading orientation can present either face
        // of this freestanding plaque to the camera. Put readable lettering
        // on BOTH faces so the name cannot disappear behind the housing.
        const firstLine = makeLine('ERION', 0.52, faceMaterial)
        const secondLine = makeLine('BEKA', -0.72, accentMaterial)

        for(const source of [
            title.children.find(child => child.name === 'ERION'),
            title.children.find(child => child.name === 'BEKA')
        ])
        {
            const backFace = source.clone()
            backFace.name = source.name + ' (reverse face)'
            backFace.position.z = -0.34
            backFace.rotation.y = Math.PI
            backFace.castShadow = true
            backFace.receiveShadow = true
            title.add(backFace)
        }

        const railMaterial = new THREE.MeshStandardMaterial({
            color: '#e5a66c',
            metalness: 0.72,
            roughness: 0.22,
            emissive: '#47251b',
            emissiveIntensity: 0.12
        })
        const railWidth = plateWidth - 0.72
        for(const y of [-1.22, 1.22])
        {
            const rail = new THREE.Mesh(
                new RoundedBoxGeometry(railWidth, 0.035, 0.045, 3, 0.017),
                railMaterial
            )
            rail.position.set(0, y, 0.34)
            rail.castShadow = true
            title.add(rail)
        }

        const rivetMaterial = new THREE.MeshStandardMaterial({
            color: '#8ed9dc',
            metalness: 0.78,
            roughness: 0.2
        })
        for(const x of [-plateWidth * 0.5 + 0.28, plateWidth * 0.5 - 0.28])
        {
            for(const y of [-plateHeight * 0.5 + 0.28, plateHeight * 0.5 - 0.28])
            {
                const rivet = new THREE.Mesh(
                    new THREE.SphereGeometry(0.065, 16, 12),
                    rivetMaterial
                )
                rivet.position.set(x, y, 0.29)
                rivet.castShadow = true
                title.add(rivet)
            }
        }

        // Keep the sculpture in the same object/physics lifecycle as the
        // imported world props. The collider covers the complete housing.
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
                            plateWidth * 0.5,
                            plateHeight * 0.5,
                            plateDepth * 0.5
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