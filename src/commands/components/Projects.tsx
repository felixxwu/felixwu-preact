import { ExternalLink } from './utils/ExternalLink'
import { Grey } from './utils/Grey'
import { Headline } from './utils/Headline'
import { Breadcrumb } from '../../components/Breadcrumb.tsx'

const projects = [
  {
    name: 'Jungle Tool',
    tech: 'TS, React',
    description:
      'In-browser drum break slicer and sequencer for Jungle, Breakbeat and old-school Hip Hop, with 30+ classic breaks ready to chop, audio effects and WAV export.',
    url: 'https://jungle-tool.web.app',
  },
  {
    name: 'WUFO Website',
    tech: 'TS, React',
    description:
      'The website for my electronic music hobby, with built-in music player and links to releases and social media.',
    url: 'https://wufo.uk',
  },
  {
    name: 'Malefiz (Barricade) Online',
    tech: 'React, Firebase',
    description:
      'A real-time online multiplayer version of the board game Malefiz (Barricade), with character customisation and an extended arcade mode.',
    url: 'https://malefiz-online.web.app',
  },
  {
    name: 'Randochord',
    tech: 'TS, React, Tone.js',
    description: 'A chord randomisation tool to help inspire writing chord progressions.',
    url: 'https://randochord.web.app',
  },
  {
    name: 'TAPPA',
    tech: 'Godot, GDScript',
    description:
      'A rally roguelike built in Godot. Drive eight point-to-point stages back to back against a target time: beat it to bank money and pick a boost, miss it and the run is over. Damage never stops the car, but always slows it.',
    url: 'https://felixxwu.itch.io/tappa',
  },
  {
    name: 'WebRTC Audio Share',
    tech: 'TS, WebRTC, C++',
    description:
      'Peer-to-peer audio rooms with lossless FLAC or Opus, screen sharing, chat and file sharing, plus a companion plugin for streaming DAW audio.',
    url: 'https://rtc-audio.web.app',
  },
]

export function Projects() {
  return (
    <>
      <Breadcrumb />
      <Headline>Personal Projects</Headline>
      <ul>
        {projects.map(p => (
          <li key={p.name}>
            <div>
              {p.name} <Grey>[{p.tech}]</Grey>
            </div>
            <div>{p.description}</div>
            <ExternalLink url={p.url}>{p.url.replace(/^https:\/\/(www\.)?/, '')}</ExternalLink>
            <br />
            <br />
          </li>
        ))}
      </ul>
    </>
  )
}
