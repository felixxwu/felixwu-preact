import { ComponentChildren } from 'preact'
import { commandsConfig } from '../../commands'
import { styled } from 'goober'
import { linkColor } from '../../../utils/consts.ts'

export function CommandLink({
  command,
  children,
}: {
  command: keyof typeof commandsConfig
  children: ComponentChildren
}) {
  return <Container href={command === 'home' ? '#' : `#${command}`}>{children}</Container>
}

const Container = styled('a')`
  color: ${linkColor};
  cursor: pointer;
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
`
