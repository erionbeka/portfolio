import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Float, Stars, Sparkles, Environment } from '@react-three/drei'
import { Suspense, useRef } from 'react'
import * as THREE from 'three'

function Planet({ position, scale, color, ring = false }: { position: [number, number, number], scale: number, color: string, ring?: boolean }) {
  const mesh = useRef<THREE.Mesh>(null!)
  useFrame((_, delta) => { if (mesh.current) mesh.current.rotation.y += delta * 0.08 })
  return <group position={position}>
    <Float speed={0.6} rotationIntensity={0.12} floatIntensity={0.22}>
      <mesh ref={mesh} scale={scale}>
        <icosahedronGeometry args={[1, 5]} />
        <meshStandardMaterial color={color} roughness={0.72} metalness={0.16} />
      </mesh>
      {ring && <mesh rotation={[1.18, 0.12, -0.2]} scale={scale * 1.55}>
        <torusGeometry args={[1, 0.012, 12, 180]} />
        <meshBasicMaterial color="#b5a6ff" transparent opacity={0.55} />
      </mesh>}
    </Float>
  </group>
}
function CameraRig({ reduced }: { reduced: boolean }) {
  const { camera } = useThree()
  useFrame((_, delta) => {
    if (reduced || typeof window === 'undefined') return
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
    const progress = THREE.MathUtils.clamp(window.scrollY / maxScroll, 0, 1)
    const targetY = -progress * 4.2
    const target = new THREE.Vector3(Math.sin(progress * Math.PI * 2) * 0.9, targetY, 8 - progress * 1.25)
    camera.position.lerp(target, 1 - Math.exp(-delta * 1.15))
    camera.lookAt(0, targetY, -1.5)
  })
  return null
}
function Scene() {
  return <>
    <color attach="background" args={['#070910']} />
    <fog attach="fog" args={['#070910', 9, 28]} />
    <ambientLight intensity={0.8} />
    <pointLight position={[4, 4, 4]} intensity={26} color="#9c8cff" />
    <pointLight position={[-5, -2, -3]} intensity={18} color="#53d8cf" />
    <Stars radius={90} depth={55} count={2200} factor={3.2} saturation={0} fade speed={0.35} />
    <Sparkles count={110} scale={18} size={1.8} speed={0.22} opacity={0.6} color="#b9c8ff" />
    <Planet position={[3.5, 1.4, -5]} scale={1.55} color="#38416c" ring />
    <Planet position={[-4.6, -2.1, -8]} scale={0.78} color="#286c72" />
    <Planet position={[0.3, -5.5, -12]} scale={2.1} color="#292e4d" ring />
    <Environment preset="night" />
  </>
}
export default function World() {
  const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  return <div className="world" aria-hidden="true">
    <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 8], fov: 48 }} gl={{ antialias: false, alpha: false, powerPreference: 'low-power' }}>
      <Suspense fallback={null}><CameraRig reduced={reduce} /><Scene /></Suspense>
    </Canvas>
    <div className={reduce ? 'world-vignette still' : 'world-vignette'} />
  </div>
}