import { ComponentChildren } from 'preact'
import { useLayoutEffect, useRef } from 'preact/hooks'
import { revealSpeed } from '../utils/consts'

// Unrevealed text is only painted transparent, so the layout is full size from the start and scrolling lands correctly.
const unrevealed = window.Highlight && new Highlight()
if (unrevealed) CSS.highlights.set('unrevealed', unrevealed)

const started = new WeakSet<object>()

/** Makes a command's output appear letter by letter, like a terminal printing it. */
export function Reveal({ children }: { children: object & ComponentChildren }) {
  const ref = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const root = ref.current!
    // The screen can remount, for example on window resize, and old output shouldn't print again.
    if (!unrevealed || started.has(children) || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    started.add(children)

    const range = new Range()
    range.selectNodeContents(root)
    unrevealed.add(range)

    // Bullets and dividers aren't text, so they are hidden separately until the printing reaches them.
    const toggleDecorations = () =>
      root.querySelectorAll('li, hr').forEach(el => el.classList.toggle('unrevealed', range.comparePoint(el, 0) >= 0))
    toggleDecorations()

    let start: number
    let frame = requestAnimationFrame(function step(now) {
      start ??= now
      let left = Math.floor(((now - start) / 1000) * revealSpeed)
      // The text is looked up afresh each frame because it can redraw mid-print, such as when the window resizes.
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
      let node = walker.nextNode() as Text | null
      while (node && node.length <= left) {
        left -= node.length
        node = walker.nextNode() as Text | null
      }
      if (node) {
        range.setStart(node, left)
        range.setEnd(root, root.childNodes.length)
        frame = requestAnimationFrame(step)
      } else {
        unrevealed.delete(range)
        range.collapse(false)
      }
      toggleDecorations()
    })

    return () => {
      cancelAnimationFrame(frame)
      unrevealed.delete(range)
      root.querySelectorAll('.unrevealed').forEach(el => el.classList.remove('unrevealed'))
    }
  }, [])

  return <div ref={ref}>{children}</div>
}
