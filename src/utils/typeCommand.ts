import { submitCommand } from '../commands/submitCommand'
import { typingDuration } from './consts'
import { inputText, keysPressed, screenContent } from './signals'

export async function typeCommand(command: string) {
  let i = 0
  while (i < command.length) {
    inputText.value = command.slice(0, i + 1)
    keysPressed.value = [command[i]]
    await new Promise(r => setTimeout(r, typingDuration / command.length))
    i++
  }
  keysPressed.value = ['Enter']
  screenContent.value = []

  submitCommand()
  await new Promise(r => setTimeout(r, 70))
  keysPressed.value = []
}
