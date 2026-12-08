import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { memo, useEffect, useRef } from 'react'
import type { Group } from 'three'
import WebGL from 'three/addons/capabilities/WebGL.js'
import { glassFragmentShader, glassVertexShader } from './glassShader'
import { HedgehogGarden } from './HedgehogGarden'

type GlobeSceneProps = {
  mouse: { x: number; y: number }
  onReady: () => void
  onUnavailable: () => void
}

const supportsWebGL = WebGL.isWebGL2Available()

// Максимальные углы наклона (радианы)
const MAX_ROTATION_X = 0.45
const MAX_ROTATION_Y = 0.9
const MAX_ROTATION_Z = 0.35
const DAMPING = 0.1

const GlobeBody = memo(function GlobeBody() {
  return (
    <>
      <mesh position={[0, -1.285, 0]}>
        <cylinderGeometry args={[1.1, 1.22, 0.255, 64]} />
        <meshPhysicalMaterial
          color="#36ac17"
          roughness={0.21}
          clearcoat={0.85}
        />
      </mesh>
      <mesh position={[0, -1.09, 0]}>
        <cylinderGeometry args={[0.98, 1.09, 0.17, 64]} />
        <meshPhysicalMaterial color="#168248" roughness={0.24} clearcoat={1} />
      </mesh>
      <mesh position={[0, -1.019, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.975, 0.038, 14, 72]} />
        <meshStandardMaterial color="#c8f773" roughness={0.22} />
      </mesh>
      <mesh position={[0, 0.14, 0]} renderOrder={3}>
        <sphereGeometry args={[1.36, 64, 48]} />
        <shaderMaterial
          vertexShader={glassVertexShader}
          fragmentShader={glassFragmentShader}
          transparent
          depthWrite={false}
        />
      </mesh>
    </>
  )
})

function SceneContent({
  mouse,
  onUnavailable,
}: Pick<GlobeSceneProps, 'mouse' | 'onUnavailable'>) {
  const sceneRef = useRef<Group>(null)
  const canvas = useThree((state) => state.gl.domElement)

  useEffect(() => {
    canvas.addEventListener('webglcontextlost', onUnavailable)
    return () => canvas.removeEventListener('webglcontextlost', onUnavailable)
  }, [canvas, onUnavailable])

  useFrame(() => {
    const current = sceneRef.current
    if (!current) return

    current.rotation.x +=
      (-mouse.y * MAX_ROTATION_X - current.rotation.x) * DAMPING
    current.rotation.y +=
      (mouse.x * MAX_ROTATION_Y - current.rotation.y) * DAMPING
    current.rotation.z +=
      (mouse.x * MAX_ROTATION_Z - current.rotation.z) * DAMPING
  })

  return (
    <group ref={sceneRef}>
      <GlobeBody />
      <HedgehogGarden />
    </group>
  )
}

export default function GlobeScene({
  mouse,
  onReady,
  onUnavailable,
}: GlobeSceneProps) {
  useEffect(() => {
    if (!supportsWebGL) onUnavailable()
  }, [onUnavailable])

  if (!supportsWebGL) return null

  return (
    <Canvas
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      aria-hidden="true"
      camera={{ position: [0.2, 0.8, 5.85], fov: 40 }}
      dpr={[1, 1.5]}
      frameloop="always"
      gl={{ alpha: true, antialias: true }}
      onCreated={onReady}
      onError={onUnavailable}
    >
      <hemisphereLight args={['#f5feff', '#6592a3', 1.8]} />
      <directionalLight position={[-3, 5, 5]} intensity={3.1} />
      <directionalLight position={[4, 2, -3]} intensity={1.5} color="#85ffe9" />
      <SceneContent mouse={mouse} onUnavailable={onUnavailable} />
    </Canvas>
  )
}
