import { commands } from '../commands/commands.tsx'
import { submitCommand } from '../commands/submitCommand'
import { commandHistory, commandPos, inputText } from './signals'

/** What the terminal does for the keys that don't type a character, whether pressed for real or on the 3D laptop. */
export function runCommandKey(key: string) {
  if (key === 'Enter') submitCommand()

  if (key === 'Tab' && inputText.value) {
    const match = Object.keys(commands).find(command => command.startsWith(inputText.value))
    if (match !== undefined) inputText.value = match
  }

  if (key === 'ArrowUp') {
    commandPos.value = Math.min(commandPos.value + 1, commandHistory.length - 1)
    inputText.value = commandHistory[commandPos.value] ?? ''
  }

  if (key === 'ArrowDown') {
    commandPos.value = Math.max(commandPos.value - 1, -1)
    inputText.value = commandHistory[commandPos.value] ?? ''
  }
}
