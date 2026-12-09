import {
  Shader,
  ChromaFlow,
  FilmGrain,
  FlutedGlass,
  Swirl,
} from 'shaders/react'

export default function Undertones7() {
  return (
    <Shader>
      <Swirl
        colorA="#000000"
        colorB="#0a0a0a"
        detail={1.7} />
      <ChromaFlow
        baseColor="#18181a"
        downColor="#f2ff00"
        leftColor="#11ff00"
        momentum={13}
        rightColor="#d2ff61"
        upColor="#55ff00" />
      <FlutedGlass
        aberration={0.61}
        angle={28}
        frequency={8}
        highlight={0.12}
        highlightSoftness={0}
        lightAngle={-90}
        refraction={4}
        shape="rounded"
        softness={1}
        speed={0.15} />
      <FilmGrain
        strength={0.05} />
    </Shader>
  )
}
