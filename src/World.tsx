import { Html, Sparkles, Stars } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Suspense, useEffect, useMemo, useRef, type RefObject } from 'react'
import * as THREE from 'three'

export type Project = {
  id: string
  name: string
  subtitle: string
  description: string
  url: string
  color: string
  position: [number, number, number]
}

const projects: Project[] = [
  { id: 'playground', name: 'PLAYGROUND LIFE', subtitle: 'A world built around people', description: 'An AAC-enabled guided-play platform connecting therapists, families and meaningful moments of learning.', url: 'https://playground-life.com', color: '#ffbd70', position: [-12, 0, -27] },
  { id: 'systems', name: 'SYSTEMS OUTPOST', subtitle: 'The infrastructure behind the scenes', description: 'IT operations, Linux, networking, service reliability and the everyday work of making technology dependable.', url: 'https://github.com/erionbeka', color: '#70d9ff', position: [12, 0, -56] },
  { id: 'nexio', name: 'NEXIO TECH', subtitle: 'A digital marketplace in progress', description: 'An independent e-commerce experiment focused on a clean, useful shopping experience for technology products.', url: 'https://github.com/erionbeka', color: '#c5a2ff', position: [-10, 0, -85] },
  { id: 'workshop', name: 'THE WORKSHOP', subtitle: 'Curiosity never parks', description: 'Experiments, prototypes and ideas explored through making, testing and continuous learning.', url: 'https://github.com/erionbeka', color: '#83edc7', position: [10, 0, -114] },
]

const keys = new Set<string>()
function Input() {
  useEffect(() => {
    const down = (e: KeyboardEvent) => { if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault(); keys.add(e.key.toLowerCase()) }
    const up = (e: KeyboardEvent) => keys.delete(e.key.toLowerCase())
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    const clear = () => keys.clear()
    window.addEventListener('blur', clear)
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); window.removeEventListener('blur', clear) }
  }, [])
  return null
}

function HoverRacer({ groupRef }: { groupRef: RefObject<THREE.Group> }) {
  const glow = useRef<THREE.Mesh>(null!)
  const thrusterLight = useRef<THREE.PointLight>(null!)
  const velocity = useRef(0)
  const yaw = useRef(0)
  const { camera } = useThree()
  const target = useMemo(() => new THREE.Vector3(), [])
  const cameraTarget = useMemo(() => new THREE.Vector3(), [])
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.04)
    const throttle = keys.has('w') || keys.has('arrowup') ? 1 : 0
    const reverse = keys.has('s') || keys.has('arrowdown') ? 1 : 0
    const steering = (keys.has('a') || keys.has('arrowleft') ? 1 : 0) - (keys.has('d') || keys.has('arrowright') ? 1 : 0)
    const boost = keys.has('shift')
    const braking = keys.has(' ')
    const maxSpeed = boost ? 34 : 23
    const desired = throttle ? maxSpeed : reverse ? -9 : 0
    velocity.current = THREE.MathUtils.damp(velocity.current, desired, braking ? 8 : throttle || reverse ? 2.4 : 0.8, dt)
    const steerPower = THREE.MathUtils.clamp(Math.abs(velocity.current) / 9, 0.15, 1)
    yaw.current += steering * dt * 1.7 * steerPower * (velocity.current < 0 ? -1 : 1)
    groupRef.current.position.x += Math.sin(yaw.current) * velocity.current * dt
    groupRef.current.position.z -= Math.cos(yaw.current) * velocity.current * dt
    groupRef.current.position.x = THREE.MathUtils.clamp(groupRef.current.position.x, -24, 24)
    groupRef.current.position.y = 0.75 + Math.sin(state.clock.elapsedTime * 3.2) * 0.055
    groupRef.current.rotation.y = yaw.current
    groupRef.current.rotation.z = THREE.MathUtils.damp(groupRef.current.rotation.z, -steering * 0.13 * steerPower, 5, dt)
    if (glow.current) {
      const material = glow.current.material as THREE.MeshBasicMaterial
      material.opacity = THREE.MathUtils.damp(material.opacity, throttle || boost ? 0.95 : 0.45, 5, dt)
      glow.current.scale.z = boost ? 1.7 : 1
    }
    if (thrusterLight.current) {
      thrusterLight.current.intensity = boost ? 12 : throttle ? 7 : 4
    }
    target.set(groupRef.current.position.x, groupRef.current.position.y, groupRef.current.position.z)
    const behind = new THREE.Vector3(Math.sin(yaw.current) * 10, 5.5, Math.cos(yaw.current) * 10)
    cameraTarget.copy(target).add(behind)
    camera.position.lerp(cameraTarget, 1 - Math.exp(-dt * 3.2))
    camera.lookAt(target.x, target.y + 0.5, target.z - 5)
  })
  return <group ref={groupRef}>
    <mesh castShadow position={[0, 0.08, 0]}><capsuleGeometry args={[0.55, 2.3, 5, 12]} /><meshStandardMaterial color="#182b42" metalness={0.8} roughness={0.22} /></mesh>
    <mesh castShadow position={[0, 0.55, -0.25]} scale={[0.8, 0.42, 0.9]}><sphereGeometry args={[1, 32, 20]} /><meshPhysicalMaterial color="#a6e9f5" metalness={0.45} roughness={0.12} clearcoat={1} /></mesh>
    <mesh position={[0, 0.22, -1.12]} rotation={[Math.PI / 2, 0, 0]}><coneGeometry args={[0.45, 0.8, 8]} /><meshStandardMaterial color="#ffbd70" emissive="#ff6b32" emissiveIntensity={1.8} /></mesh>
    {[-1, 1].map(x => <group key={x} position={[x * 0.72, -0.12, 0.25]}>
      <mesh rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.36, 0.085, 12, 32]} /><meshStandardMaterial color="#263b55" metalness={0.8} roughness={0.28} /></mesh>
      <mesh rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.2, 0.025, 8, 24]} /><meshBasicMaterial color="#70d9ff" /></mesh>
    </group>)}
    <mesh ref={glow} position={[0, 0.08, 1.25]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.12, 0.32, 1.6, 16]} /><meshBasicMaterial color="#70d9ff" transparent opacity={0.45} /></mesh>
    <pointLight ref={thrusterLight} position={[0, 0.1, 1.4]} color="#70d9ff" intensity={4} distance={5} />
  </group>
}

function Portal({ project }: { project: Project }) {
  const ring = useRef<THREE.Mesh>(null!)
  const beacon = useRef<THREE.Group>(null!)
  useFrame((state, delta) => {
    if (ring.current) ring.current.rotation.z += delta * 0.35
    if (beacon.current) beacon.current.position.y = 1.4 + Math.sin(state.clock.elapsedTime * 1.8 + project.position[2]) * 0.18
  })
  return <group position={project.position}>
    <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]}><cylinderGeometry args={[7.2, 8, 0.5, 48]} /><meshStandardMaterial color="#15283a" metalness={0.35} roughness={0.7} /></mesh>
    <mesh ref={ring} position={[0, 2.1, 0]}><torusGeometry args={[3.3, 0.13, 16, 80]} /><meshStandardMaterial color={project.color} emissive={project.color} emissiveIntensity={2.2} metalness={0.55} roughness={0.2} /></mesh>
    <mesh position={[0, 2.1, 0]}><circleGeometry args={[3.15, 48]} /><meshBasicMaterial color={project.color} transparent opacity={0.09} side={THREE.DoubleSide} /></mesh>
    <group ref={beacon} position={[0, 1.4, 0]}>
      <mesh><octahedronGeometry args={[0.65, 1]} /><meshStandardMaterial color={project.color} emissive={project.color} emissiveIntensity={1.5} metalness={0.5} roughness={0.18} /></mesh>
      <pointLight color={project.color} intensity={8} distance={12} />
    </group>
    <Html position={[0, 5.2, 0]} center distanceFactor={13} style={{ pointerEvents: 'none', whiteSpace: 'nowrap' }}>
      <div className="world-label"><span style={{ background: project.color }} />{project.name}</div>
    </Html>
  </group>
}

function WorldScene({ onDiscover }: { onDiscover: (project: Project) => void }) {
  const craft = useRef<THREE.Group>(null!)
  const nearby = useRef<string | null>(null)
  const lastE = useRef(false)
  useFrame(() => {
    if (!craft.current) return
    let nearest: Project | null = null
    let distance = Infinity
    for (const project of projects) {
      const d = Math.hypot(craft.current.position.x - project.position[0], craft.current.position.z - project.position[2])
      if (d < distance) { distance = d; nearest = project }
    }
    nearby.current = distance < 8 ? nearest?.id ?? null : null
    const interact = keys.has('e')
    if (interact && !lastE.current && nearby.current) {
      const selected = projects.find(p => p.id === nearby.current)
      if (selected) onDiscover(selected)
    }
    lastE.current = interact
  })
  return <group>
    <color attach="background" args={['#091321']} />
    <fog attach="fog" args={['#091321', 38, 165]} />
    <ambientLight intensity={0.8} />
    <hemisphereLight args={['#b9eaff', '#15243b', 1.2]} />
    <directionalLight position={[-25, 35, -15]} intensity={2.6} castShadow shadow-mapSize={[2048, 2048]} />
    <pointLight position={[0, 12, -35]} color="#4abfff" intensity={35} distance={75} />
    <Stars radius={180} depth={90} count={2400} factor={3.5} saturation={0.3} fade speed={0.25} />
    <Sparkles count={450} scale={[52, 20, 145]} size={2.2} speed={0.22} opacity={0.65} color="#8bdcff" />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.65, -60]} receiveShadow><planeGeometry args={[58, 180, 1, 1]} /><meshStandardMaterial color="#13283b" roughness={0.88} metalness={0.15} /></mesh>
    {Array.from({ length: 46 }, (_, i) => <mesh key={i} position={[Math.sin(i * 8.2) * 19, -0.4, -i * 3.8 - 4]} rotation={[0, i, 0]}><boxGeometry args={[0.16, 0.06, 1.1]} /><meshBasicMaterial color={i % 2 ? '#4bd4e9' : '#f6b86b'} transparent opacity={0.5} /></mesh>)}
    {projects.map(p => <Portal key={p.id} project={p} />)}
    {Array.from({ length: 28 }, (_, i) => <group key={i} position={[Math.sin(i * 12.4) * 21, 0, -i * 5.1 - 5]}>
      <mesh position={[0, 1.5 + (i % 3), 0]}><icosahedronGeometry args={[1.2 + (i % 4) * 0.35, 1]} /><meshStandardMaterial color={i % 2 ? '#24516a' : '#30415d'} roughness={0.85} flatShading /></mesh>
      <mesh position={[0, 0.15, 0]}><cylinderGeometry args={[1.8, 2.4, 0.5, 6]} /><meshStandardMaterial color="#1b3046" /></mesh>
    </group>)}
    <HoverRacer groupRef={craft} />
  </group>
}

export default function World({ onDiscover }: { onDiscover: (project: Project) => void }) {
  return <div className="game-world">
    <Canvas shadows dpr={[1, 1.6]} camera={{ position: [0, 5, 10], fov: 62 }} gl={{ antialias: true, powerPreference: 'high-performance' }}>
      <Suspense fallback={null}><Input /><WorldScene onDiscover={onDiscover} /></Suspense>
    </Canvas>
  </div>
}
