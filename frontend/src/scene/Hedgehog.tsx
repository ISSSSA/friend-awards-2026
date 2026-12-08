import { ConeGeometry, Quaternion, Vector3 } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const spineRings = [
  { angle: 0.13, count: 6 },
  { angle: 0.42, count: 10 },
  { angle: 0.72, count: 13 },
  { angle: 1.03, count: 17 },
  { angle: 1.34, count: 19 },
  { angle: 1.66, count: 20 },
]
const up = new Vector3(0, 1, 0)
const spines = spineRings.flatMap(({ angle, count }, ring) =>
  Array.from({ length: count }, (_, index) => {
    const turn = ((index + (ring % 2) * 0.5) / count) * 2 * Math.PI
    const direction = new Vector3(
      Math.sin(angle) * Math.cos(turn),
      Math.sin(angle) * Math.sin(turn),
      -Math.cos(angle),
    )
    return new ConeGeometry(0.083, 0.27, 7)
      .applyQuaternion(new Quaternion().setFromUnitVectors(up, direction))
      .translate(direction.x * 0.54, direction.y * 0.57, direction.z * 0.47)
  }),
)
const spineGeometry = mergeGeometries(spines)
spines.forEach((spine) => spine.dispose())

export function Hedgehog({ showFeet = true }: { showFeet?: boolean }) {
  return (
    <group position={[-0.14, -0.22, 0.02]} rotation={[0, -0.14, 0.06]}>
      <mesh position={[0, 0.03, -0.11]} scale={[0.52, 0.56, 0.48]}>
        <sphereGeometry args={[1, 36, 24]} />
        <meshStandardMaterial color="#955022" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.03, -0.16]} geometry={spineGeometry}>
        <meshStandardMaterial color="#a15523" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.02, 0.16]} scale={[0.43, 0.49, 0.39]}>
        <sphereGeometry args={[1, 36, 24]} />
        <meshStandardMaterial color="#fabe79" roughness={0.53} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh
            position={[side * 0.32, 0.33, 0.17]}
            scale={[0.13, 0.15, 0.073]}
          >
            <sphereGeometry args={[1, 24, 16]} />
            <meshStandardMaterial color="#df8b57" roughness={0.55} />
          </mesh>
          <mesh
            position={[side * 0.152, 0.12, 0.508]}
            scale={[0.071, 0.085, 0.059]}
          >
            <sphereGeometry args={[1, 24, 16]} />
            <meshPhysicalMaterial
              color="#211511"
              roughness={0.12}
              clearcoat={1}
            />
          </mesh>
          {showFeet && (
            <mesh
              position={[side * 0.19, -0.43, 0.26]}
              scale={[0.13, 0.074, 0.19]}
            >
              <sphereGeometry args={[1, 24, 16]} />
              <meshStandardMaterial color="#d98151" roughness={0.56} />
            </mesh>
          )}
        </group>
      ))}
      <mesh position={[0, -0.072, 0.477]} scale={[0.23, 0.16, 0.22]}>
        <sphereGeometry args={[1, 30, 20]} />
        <meshStandardMaterial color="#ffd49d" roughness={0.51} />
      </mesh>
      <mesh position={[0, -0.018, 0.675]} scale={[0.095, 0.068, 0.065]}>
        <sphereGeometry args={[1, 24, 16]} />
        <meshPhysicalMaterial color="#291913" roughness={0.16} clearcoat={1} />
      </mesh>
    </group>
  )
}
