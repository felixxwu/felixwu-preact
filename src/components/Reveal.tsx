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

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    let node = walker.nextNode() as Text | null
    if (!node) return

    const range = new Range()
    range.setStart(node, 0)
    range.setEnd(root, root.childNodes.length)
    unrevealed.add(range)

    // Bullets and dividers aren't text, so they are hidden separately until the printing reaches them.
    const decorations = [...root.querySelectorAll('li, hr')]
    const toggleDecorations = () =>
      decorations.forEach(el => el.classList.toggle('unrevealed', range.comparePoint(el, 0) >= 0))
    toggleDecorations()

    let passed = 0
    let start: number
    let frame = requestAnimationFrame(function step(now) {
      start ??= now
      const shown = Math.floor(((now - start) / 1000) * revealSpeed)
      while (node && passed + node.length <= shown) {
        passed += node.length
        node = walker.nextNode() as Text | null
      }
      if (node) {
        range.setStart(node, shown - passed)
        frame = requestAnimationFrame(step)
      } else {
        range.collapse(false)
        unrevealed.delete(range)
      }
      toggleDecorations()
    })

    return () => {
      cancelAnimationFrame(frame)
      unrevealed.delete(range)
      decorations.forEach(el => el.classList.remove('unrevealed'))
    }
  }, [])

  return <div ref={ref}>{children}</div>
}
