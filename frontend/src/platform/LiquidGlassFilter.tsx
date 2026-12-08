export function LiquidGlassFilter() {
  return (
    <svg
      className="liquid-glass-filter"
      width="0"
      height="0"
      aria-hidden="true"
      focusable="false"
    >
      <filter id="awards-glass-refraction" colorInterpolationFilters="sRGB">
        <feTurbulence
          baseFrequency="0.011 0.035"
          numOctaves="1"
          seed="13"
          result="ripple"
        />
        <feDisplacementMap
          in="SourceGraphic"
          in2="ripple"
          scale="12"
          xChannelSelector="R"
          yChannelSelector="G"
        />
      </filter>
    </svg>
  )
}
