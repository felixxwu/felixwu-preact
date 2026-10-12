import { commands } from '../commands'
import { CommandLink } from './utils/CommandLink'

export function UnknownCommand(command: string) {
  const suggestion = Object.keys(commands)
    .filter(c => !commands[c].hidden && !commands[c].admin)
    .find(c => editDistance(c, command) <= 2)

  return (
    <div>
      "{command}" is an unrecognised command.{' '}
      {suggestion && (
        <>
          {/* @ts-ignore */}
          Did you mean <CommandLink command={suggestion}>"{suggestion}"</CommandLink>?{' '}
        </>
      )}
      Type <CommandLink command='help'>"help"</CommandLink> to see the list of available commands.
    </div>
  )
}

export function editDistance(a: string, b: string) {
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const row = [i]
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    }
    prev = row
  }
  return prev[b.length]
}
