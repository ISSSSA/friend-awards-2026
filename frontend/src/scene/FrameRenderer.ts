import {
  ACESFilmicToneMapping,
  DirectionalLight,
  ExtrudeGeometry,
  HemisphereLight,
  Mesh,
  MeshPhysicalMaterial,
  OrthographicCamera,
  Path,
  PMREMGenerator,
  Scene,
  Shape,
  WebGLRenderer,
} from 'three'
import WebGL from 'three/addons/capabilities/WebGL.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import type { FrameStyle } from '../platform/types'

export const frameSize = 192
export type GlassStyle = Exclude<FrameStyle, 'none'>

const glassColors: Record<GlassStyle, string> = {
  aqua: '#189bd6',
  mint: '#49c581',
  pearl: '#927ee3',
}

function roundSquare(path: Path, size: number, radius: number) {
  path.moveTo(-size + radius, -size)
  path.lineTo(size - radius, -size)
  path.quadraticCurveTo(size, -size, size, -size + radius)
  path.lineTo(size, size - radius)
  path.quadraticCurveTo(size, size, size - radius, size)
  path.lineTo(-size + radius, size)
  path.quadraticCurveTo(-size, size, -size, size - radius)
  path.lineTo(-size, -size + radius)
  path.quadraticCurveTo(-size, -size, -size + radius, -size)
}

function makeFrameGeometry() {
  const shape = new Shape()
  const opening = new Path()
  roundSquare(shape, 0.87, 0.25)
  roundSquare(opening, 0.815, 0.22)
  shape.holes.push(opening)
  return new ExtrudeGeometry(shape, {
    depth: 0.1,
    curveSegments: 10,
    bevelSegments: 5,
    bevelSize: 0.025,
    bevelThickness: 0.043,
  }).translate(0, 0, -0.05)
}

class FrameRenderer {
  readonly renderer = new WebGLRenderer({ alpha: true, antialias: true })
  private readonly camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 20)
  private readonly scene = new Scene()
  private readonly glass = new MeshPhysicalMaterial({
    roughness: 0.18,
    metalness: 0.28,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
    envMapIntensity: 0.65,
    transparent: true,
    opacity: 0.87,
  })
  private readonly frame = new Mesh(makeFrameGeometry(), this.glass)

  constructor() {
    this.renderer.setSize(frameSize, frameSize, false)
    this.renderer.toneMapping = ACESFilmicToneMapping
    this.camera.position.z = 5
    const room = new RoomEnvironment()
    const pmrem = new PMREMGenerator(this.renderer)
    this.scene.environment = pmrem.fromScene(room, 0.055).texture
    room.dispose()
    pmrem.dispose()

    const key = new DirectionalLight('#fffff2', 1.55)
    key.position.set(-2, 4, 5)
    const rim = new DirectionalLight('#b7eaff', 1.3)
    rim.position.set(3, -2, 2)
    this.scene.add(
      this.frame,
      key,
      rim,
      new HemisphereLight('#f0ffff', '#4b619a', 1.1),
    )
  }

  draw(
    target: CanvasRenderingContext2D,
    style: GlassStyle,
    pitch: number,
    yaw: number,
  ) {
    this.glass.color.set(glassColors[style])
    this.frame.rotation.set(pitch, yaw, 0)
    this.renderer.render(this.scene, this.camera)
    target.clearRect(0, 0, frameSize, frameSize)
    target.drawImage(this.renderer.domElement, 0, 0)
  }
}

let shared: FrameRenderer | null | undefined

export function getFrameRenderer() {
  if (shared !== undefined) return shared
  try {
    shared = WebGL.isWebGL2Available() ? new FrameRenderer() : null
  } catch {
    shared = null
  }
  return shared
}
