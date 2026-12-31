/// <reference types="vite/client" />

declare class Highlight extends Set<Range> {}
declare namespace CSS {
  const highlights: Map<string, Highlight>
}
interface Window {
  Highlight?: typeof Highlight
}
