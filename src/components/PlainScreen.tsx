import { styled } from 'goober'
import { JSX } from 'preact/jsx-runtime'
import { color1 } from '../utils/consts'

/** The terminal filling the whole page with no laptop around it, for phones and browsers that can't draw the 3D one. */
export function PlainScreen({ children }: { children: JSX.Element }) {
  return <Container id='screen-container'>{children}</Container>
}

const Container = styled('div')`
  width: 100vw;
  height: 100svh;
  overflow-y: auto;
  background-color: ${color1};
`
