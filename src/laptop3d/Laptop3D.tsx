import { effect } from '@preact/signals'
import { useEffect, useRef, useState } from 'preact/hooks'
import { JSX } from 'preact/jsx-runtime'
import { LidHandle } from '../components/LidHandle'
import { PlainScreen } from '../components/PlainScreen'
import { color4 } from '../utils/consts'
import { angle, keysPressed, mouseDown } from '../utils/signals'
import init, { Laptop as Renderer } from './pkg/laptop'

/** The laptop drawn in 3D by Rust, with the terminal laid over its screen; without WebGPU only the terminal is shown. */
export function Laptop3D({ children }: { children: JSX.Element }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const screen = useRef<HTMLDivElement>(null)
  const handle = useRef<HTMLDivElement>(null)
  const [failed, setFailed] = useState(!('gpu' in navigator))

  useEffect(() => {
    if (failed) return
    let cleanUp = () => {}
    let unmounted = false

    const start = async () => {
      await init()
      const renderer = await Renderer.create(canvas.current!)
      if (unmounted) return renderer.free()
      cleanUp = run(renderer, screen.current!, handle.current!)
    }
    start().catch(e => {
      console.error(e)
      if (!unmounted) setFailed(true)
    })

    return () => {
      unmounted = true
      cleanUp()
    }
  }, [failed])

  if (failed) return <PlainScreen children={children} />

  return (
    <>
      <canvas ref={canvas} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
      <div id='screen-container' ref={screen} style={screenStyle}>
        {children}
      </div>
      <div ref={handle} style={{ position: 'absolute', left: 0, top: 0 }}>
        <LidHandle />
      </div>
    </>
  )
}

function run(renderer: Renderer, screen: HTMLElement, handle: HTMLElement) {
  let frame = 0
  let lean = [0, 0]

  const draw = (time: number) => {
    const keys = keysPressed.value.join('\n').toLowerCase()
    const moving = renderer.draw(time, angle.value, mouseDown.value, keys, lean[0], lean[1])
    const placement = renderer.placement()
    screen.style.transform = `matrix3d(${placement.slice(0, 16).join()})`
    screen.style.visibility = placement[16] ? 'visible' : 'hidden'
    handle.style.transform = `translate(${placement[17]}px, ${placement[18]}px)`
    frame = moving ? requestAnimationFrame(draw) : 0
  }
  const requestDraw = () => {
    frame ||= requestAnimationFrame(draw)
  }

  const onResize = () => {
    const [width, height] = renderer.resize(innerWidth, innerHeight, devicePixelRatio)
    screen.style.width = `${width}px`
    screen.style.height = `${height}px`
    requestDraw()
  }
  onResize()
  addEventListener('resize', onResize)

  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    lean = [(e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2]
    requestDraw()
  }
  const onPointerLeave = () => {
    lean = [0, 0]
    requestDraw()
  }
  addEventListener('pointermove', onPointerMove)
  document.documentElement.addEventListener('pointerleave', onPointerLeave)

  const stopWatching = effect(() => {
    angle.value
    keysPressed.value
    requestDraw()
  })

  return () => {
    cancelAnimationFrame(frame)
    removeEventListener('resize', onResize)
    removeEventListener('pointermove', onPointerMove)
    document.documentElement.removeEventListener('pointerleave', onPointerLeave)
    stopWatching()
    renderer.free()
  }
}

const screenStyle = {
  visibility: 'hidden',
  position: 'absolute',
  left: 0,
  top: 0,
  transformOrigin: '0 0',
  overflowY: 'auto',
  scrollbarWidth: 'thin',
  scrollbarColor: `${color4} transparent`,
} as const
