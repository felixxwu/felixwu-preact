import { maxLidAngle } from './consts'
import { angle } from './signals'
import { typeCommand } from './typeCommand'

const hashCommand = () => decodeURIComponent(location.hash.slice(1)) || 'home'

export const startup = async () => {
  window.onhashchange = () => {
    if (!location.hash) history.replaceState(null, '', location.pathname)
    typeCommand(hashCommand())
  }
  await new Promise(r => setTimeout(r))
  angle.value = maxLidAngle
  await new Promise(r => setTimeout(r, 1500))
  await typeCommand(hashCommand())
}
