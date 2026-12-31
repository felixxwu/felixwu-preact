import { vars } from '../utils/cssvars'
import { useEffect } from 'preact/hooks'
import {
  angle,
  inputText,
  keysPressed,
  laptopWidth,
  mouseDown,
  transition,
} from '../utils/signals'
import { keyboardAngle, maxLidAngle } from '../utils/consts'
import { runCommandKey } from '../utils/commandKeys'
import { ComponentChildren } from 'preact'
import { startup } from '../utils/startup'

export function Provider({ children }: { children: ComponentChildren }) {
  const styles = Object.keys(vars)
    .map(key => ({
      [`--${key}`]: `${vars[key as keyof typeof vars].signal.value}${
        vars[key as keyof typeof vars].unit
      }`,
    }))
    .reduce((acc, curr) => ({ ...acc, ...curr }), {})

  const onResize = () => {
    const widthFromHeight = window.innerHeight
    const widthFromWidth = window.innerWidth - 50
    laptopWidth.value = Math.min(widthFromHeight, widthFromWidth)
  }

  onResize()

  useEffect(() => {
    startup().then()

    window.onresize = onResize

    window.onpointerup = () => {
      mouseDown.value = false
      transition.value = 1
    }

    window.document.body.onpointermove = (e: MouseEvent) => {
      if (mouseDown.value) {
        transition.value = 0
        angle.value = Math.max(
          keyboardAngle,
          Math.min(angle.value - e.movementY * 0.3, maxLidAngle + 50)
        )
      }
    }

    window.onkeydown = (e: KeyboardEvent) => {
      const onLink = e.target instanceof HTMLAnchorElement
      if (
        (onLink && (e.key === 'Enter' || e.key === 'Tab')) ||
        (e.key === 'Tab' && !inputText.value)
      ) {
        return
      }

      document.getElementById('input')?.focus()
      keysPressed.value = [...keysPressed.value, e.key]

      if (e.key === 'Tab') e.preventDefault()
      runCommandKey(e.key)
    }

    window.onkeyup = (e: KeyboardEvent) => {
      keysPressed.value = keysPressed.value.filter(k => k !== e.key)
    }

    window.onblur = () => {
      keysPressed.value = []
    }
  }, [])

  return <div style={styles}>{children}</div>
}
