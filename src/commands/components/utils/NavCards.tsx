import { styled } from 'goober'
import { useLayoutEffect, useRef, useState } from 'preact/hooks'
import { commandsConfig } from '../../commands'
import { CommandLink } from './CommandLink'
import { ExternalLink } from './ExternalLink'

type Card = { title: string; text?: string; note: string | string[] } & (
  | { command: keyof typeof commandsConfig }
  | { url: string }
)

/** A full-width, two-column menu of clickable boxes, drawn with text characters so they print like the rest of the terminal. */
export function NavCards({ cards }: { cards: Card[] }) {
  const { grid, ruler, width } = useCardWidth()
  const line = '─'.repeat(width + 2)
  const wrapped = cards.map(card => ({
    card,
    title: wrap(card.title, width),
    text: wrap(card.text ?? '', width),
    note: [card.note].flat().flatMap(note => wrap(note, width)),
  }))
  const heights = wrapped.map(c => c.title.length + c.text.length + c.note.length)
  const rowHeight = (i: number) => Math.max(...heights.slice(i - (i % 2), i - (i % 2) + 2))

  return (
    <div ref={grid}>
      <Grid>
        <Ruler>
          <div ref={ruler} />
        </Ruler>
        {wrapped.map(({ card, title, text, note }, i) => {
          const blanks = Array(rowHeight(i) - heights[i]).fill('')
          const rows = [
            ...title.map(line => [Title, line] as const),
            ...[...text, ...blanks].map(line => [Text, line] as const),
            ...note.map(line => [Note, line] as const),
          ]
          const box = (
            <>
              <Border text={`┌${line}┐\n`} />
              {rows.map(([Row, line], j) => (
                <span key={j}>
                  <Border text='│ ' />
                  <Row>{line.padEnd(width)}</Row>
                  <Border text={' │\n'} />
                </span>
              ))}
              <Border text={`└${line}┘`} />
            </>
          )
          return 'url' in card ? (
            <ExternalLink key={card.url} url={card.url}>
              {box}
            </ExternalLink>
          ) : (
            <CommandLink key={card.command} command={card.command}>
              {box}
            </CommandLink>
          )
        })}
      </Grid>
    </div>
  )
}

type Link = [title: string, url: string, label?: string]

/** The outside links at the end of a page, each titled with where it goes. */
export function LinkCards({ links }: { links: Link[] }) {
  return <NavCards cards={links.map(([title, url, label]) => ({ title, url, note: label ?? shortUrl(url) }))} />
}

export function shortUrl(url: string) {
  return url.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, '')
}

// The borders are text, so the space available has to be counted in characters.
function useCardWidth() {
  const grid = useRef<HTMLDivElement>(null)
  const ruler = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(30)

  useLayoutEffect(() => {
    const measure = () => {
      if (!grid.current || !ruler.current) return
      const character = ruler.current.offsetWidth / 100
      const card = Math.floor((grid.current.clientWidth - gap) / 2 / character)
      setWidth(Math.max(10, card - 4))
    }
    // Preact loses a redraw requested while it is still drawing a layout switch.
    queueMicrotask(measure)
    const observer = new ResizeObserver(measure)
    observer.observe(grid.current!)
    return () => observer.disconnect()
  }, [])

  return { grid, ruler, width }
}

function wrap(text: string, width: number) {
  const lines: string[] = []
  const words = text.split(' ').flatMap(word => word.match(new RegExp(`.{1,${width}}`, 'g')) ?? [])
  for (const word of words) {
    const joined = `${lines[lines.length - 1]} ${word}`
    if (lines.length && joined.length <= width) lines[lines.length - 1] = joined
    else lines.push(word)
  }
  return lines
}

function Border({ text }: { text: string }) {
  return <Line aria-hidden='true'>{text}</Line>
}

const gap = 8

const Ruler = styled('div')`
  position: absolute;
  width: 0;
  height: 0;
  overflow: hidden;

  & div {
    width: 100ch;
  }
`

const Line = styled('span')`
  color: #999;
`

const Title = styled('span')``

const Text = styled('span')`
  color: white;
`

const Note = styled('span')`
  color: #999;
`

const Grid = styled('div')`
  display: grid;
  grid-template-columns: repeat(2, max-content);
  gap: ${gap}px;
  margin: 10px 0;

  &,
  & * {
    font-family: Menlo, Consolas, monospace;
    font-size: 14px;
    line-height: 1.2;
    white-space: pre;
  }

  & a {
    position: relative;
  }

  & a:hover {
    text-decoration: none;
  }

  & a:hover::after {
    content: '';
    position: absolute;
    inset: 1.2em 1ch;
    background-color: #ffffff0a;
  }
`
