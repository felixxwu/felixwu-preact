import { Reveal } from '../components/Reveal'
import { SubmittedCommand } from './components/SubmittedCommand'
import { historyLimit, screenPadding } from '../utils/consts'
import { commandHistory, commandPos, currentUser, inputText, screenContent } from '../utils/signals'
import { changesUrl, commands } from './commands'

let entryId = 0

export function submitCommand() {
  const inputCommand = inputText.value.trim().toLowerCase()
  inputText.value = ''

  setTimeout(() => {
    setTimeout(() => {
      const screen = document.getElementById('screen-container')
      const input = document.getElementById('input')
      if (!screen || !input) return
      const promptAtBottom = input.offsetTop + input.clientHeight - screen.clientHeight + 1
      const latestCommand = input.parentElement!.children[screenContent.value.length - 2] as HTMLElement | undefined
      // Output taller than the screen starts at its top, for the reader to scroll down.
      screen.scrollTop = latestCommand
        ? Math.min(promptAtBottom, latestCommand.offsetTop - screenPadding)
        : promptAtBottom
    })
  })

  for (const c of Object.keys(commands)) {
    if (
      inputCommand.startsWith(c) &&
      (inputCommand.length === c.length || inputCommand[c.length] === ' ') &&
      (commands[c].admin ? currentUser.value === 'admin' : true)
    ) {
      acceptCommand(c, inputCommand.slice(c.length + 1))
      return
    }
  }

  acceptCommand('unknown', inputCommand)
}

function acceptCommand(commandName: string, args: string) {
  const cappedContent = screenContent.value.slice(
    Math.max(0, screenContent.value.length - historyLimit)
  )

  const submittedCommandName = commandName === 'unknown' ? args : `${commandName} ${args}`
  const command = commands[commandName]

  commandHistory.unshift(submittedCommandName)

  screenContent.value = [
    ...cappedContent,
    <SubmittedCommand key={entryId++} command={submittedCommandName} />,
    <Reveal key={entryId++}>{commands[commandName].component(args)}</Reveal>,
  ]

  command.onExecute?.(args)

  const hash = commandName === 'home' ? '' : `#${commandName}`
  if (changesUrl(commandName) && location.hash !== hash) {
    history.pushState(null, '', hash || location.pathname)
  }

  commandPos.value = -1
}
