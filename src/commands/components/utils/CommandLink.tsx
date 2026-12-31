import { ComponentChildren } from 'preact'
import { changesUrl, commandsConfig } from '../../commands'
import { styled } from 'goober'
import { linkColor } from '../../../utils/consts.ts'
import { typeCommand } from '../../../utils/typeCommand.ts'

export function CommandLink({
  command,
  children,
}: {
  command: keyof typeof commandsConfig
  children: ComponentChildren
}) {
  const onClick = (e: MouseEvent) => {
    if (changesUrl(command)) return
    e.preventDefault()
    typeCommand(command)
  }

  return (
    <Container href={command === 'home' ? '#' : `#${command}`} onClick={onClick}>
      {children}
    </Container>
  )
}

const Container = styled('a')`
  color: ${linkColor};
  cursor: pointer;
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
`
