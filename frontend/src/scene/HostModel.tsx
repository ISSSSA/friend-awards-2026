import { QuadraticBezierCurve3, TubeGeometry, Vector3 } from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { Hedgehog } from './Hedgehog'

const mixerBody = new RoundedBoxGeometry(1.63, 0.19, 0.81, 3, 0.075)
const mixerTop = new RoundedBoxGeometry(1.57, 0.045, 0.75, 3, 0.022)
const faderTrack = new RoundedBoxGeometry(0.054, 0.02, 0.36, 2, 0.009)
const faderCap = new RoundedBoxGeometry(0.16, 0.058, 0.105, 3, 0.021)
const micArm = new TubeGeometry(
  new QuadraticBezierCurve3(
    new Vector3(0.62, -0.43, 0.37),
    new Vector3(0.86, 0.24, 0.38),
    new Vector3(0.51, 0.25, 0.49),
  ),
  16,
  0.028,
  8,
)
const faders = [
  { x: -0.52, z: 0.66, color: '#ff7950' },
  { x: -0.24, z: 0.48, color: '#ffd334' },
  { x: 0.04, z: 0.58, color: '#c4f36e' },
]

export function HostModel({ onAir }: { onAir: boolean }) {
  return (
    <>
      <mesh position={[0, -0.28, -0.11]} scale={[0.4, 0.37, 0.32]}>
        <sphereGeometry args={[1, 26, 18]} />
        <meshStandardMaterial color="#a55d2e" roughness={0.51} />
      </mesh>
      <mesh position={[0, -0.24, 0.044]} scale={[0.29, 0.32, 0.24]}>
        <sphereGeometry args={[1, 26, 18]} />
        <meshStandardMaterial color="#fbd099" roughness={0.5} />
      </mesh>
      <group position={[0.14, 0.46, -0.08]}>
        <Hedgehog showFeet={false} />
      </group>
      <mesh position={[0, 0.35, -0.02]} rotation={[0.15, 0, 0]}>
        <torusGeometry args={[0.53, 0.049, 12, 32, Math.PI]} />
        <meshPhysicalMaterial
          color="#345181"
          metalness={0.25}
          roughness={0.25}
        />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.54, 0.28, 0.05]}>
          <mesh scale={[0.1, 0.173, 0.143]}>
            <sphereGeometry args={[1, 22, 16]} />
            <meshPhysicalMaterial color="#16274a" roughness={0.38} />
          </mesh>
          <mesh position={[side * 0.056, 0, 0]} scale={[0.081, 0.136, 0.123]}>
            <sphereGeometry args={[1, 22, 16]} />
            <meshPhysicalMaterial
              color="#177dce"
              clearcoat={1}
              roughness={0.25}
            />
          </mesh>
        </group>
      ))}
      <group position={[0, -0.52, 0.53]} rotation={[-0.12, 0, 0]}>
        <mesh geometry={mixerBody}>
          <meshPhysicalMaterial
            color="#0d7683"
            roughness={0.27}
            clearcoat={0.8}
          />
        </mesh>
        <mesh geometry={mixerTop} position={[0, 0.1, 0]}>
          <meshPhysicalMaterial
            color="#53dec8"
            roughness={0.31}
            clearcoat={0.8}
          />
        </mesh>
        {faders.map(({ x, z, color }) => (
          <group key={color} position={[x, 0.13, 0]}>
            <mesh geometry={faderTrack}>
              <meshStandardMaterial color="#155363" roughness={0.43} />
            </mesh>
            <mesh geometry={faderCap} position={[0, 0.033, z - 0.54]}>
              <meshPhysicalMaterial
                color={color}
                roughness={0.28}
                clearcoat={0.8}
              />
            </mesh>
          </group>
        ))}
        <mesh position={[0.43, 0.14, 0.086]} scale={[1, 0.48, 1]}>
          <sphereGeometry args={[0.08, 20, 12]} />
          <meshPhysicalMaterial
            color={onAir ? '#ff4f38' : '#9d624c'}
            emissive="#ff3a12"
            emissiveIntensity={onAir ? 0.6 : 0}
            roughness={0.24}
          />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh key={side} position={[0.43 + side * 0.105, 0.134, 0.25]}>
            <cylinderGeometry args={[0.048, 0.05, 0.035, 18]} />
            <meshStandardMaterial color={side === -1 ? '#c1f5a4' : '#f5d875'} />
          </mesh>
        ))}
      </group>
      <mesh geometry={micArm}>
        <meshStandardMaterial
          color="#345568"
          roughness={0.4}
          metalness={0.28}
        />
      </mesh>
      <mesh
        position={[0.49, 0.25, 0.495]}
        rotation={[0, -0.43, -0.29]}
        scale={[0.125, 0.074, 0.076]}
      >
        <sphereGeometry args={[1, 20, 14]} />
        <meshStandardMaterial
          color="#455e76"
          roughness={0.23}
          metalness={0.32}
        />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh
            position={[side * 0.28, -0.27, 0.22]}
            rotation={[-0.74, 0, side * 0.32]}
            scale={[0.097, 0.205, 0.091]}
          >
            <sphereGeometry args={[1, 18, 12]} />
            <meshStandardMaterial color="#df9b68" roughness={0.53} />
          </mesh>
          <mesh
            position={[side * 0.32, -0.369, 0.356]}
            scale={[0.114, 0.06, 0.13]}
          >
            <sphereGeometry args={[1, 18, 12]} />
            <meshStandardMaterial color="#eea870" roughness={0.49} />
          </mesh>
        </group>
      ))}
    </>
  )
}
