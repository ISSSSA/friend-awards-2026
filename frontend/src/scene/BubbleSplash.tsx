const droplets = Array.from({ length: 10 }, (_, index) => {
  const angle = (index / 10) * Math.PI * 2
  const radius = index % 2 ? 0.81 : 1
  return {
    x: Math.cos(angle) * radius,
    y: Math.sin(angle) * radius,
    size: index % 2 ? 0.045 : 0.078,
  }
})

export function BubbleSplash() {
  return droplets.map(({ x, y, size }, index) => (
    <mesh key={index} position={[x, y, 0]}>
      <sphereGeometry args={[size, 10, 8]} />
      <meshBasicMaterial color={index % 2 ? '#f5ffff' : '#81eaff'} />
    </mesh>
  ))
}
