import { styled } from 'goober'
import { boxShadow, color6, keyboardAngle, maxLidAngle } from '../utils/consts'
import { angle, mouseDown, mouseDownY, transition } from '../utils/signals'

/** The pulsing circle on the lid's edge: click to open or close it, drag to tilt it. */
export function LidHandle() {
  const handleClick = () => {
    transition.value = 1
    angle.value = angle.value === keyboardAngle ? maxLidAngle : keyboardAngle
  }

  return (
    <Control
      onClick={handleClick}
      onPointerDown={(e: PointerEvent) => {
        mouseDown.value = true
        mouseDownY.value = e.pageY
      }}
    />
  )
}

const Control = styled('div')`
  position: absolute;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  filter: drop-shadow(${boxShadow});
  border: 5px solid ${color6};
  cursor: pointer;
  opacity: 0.5;
  translate: -50% -50%;
  animation: breathe 3s infinite;

  &:hover {
    opacity: 1;
  }

  @keyframes breathe {
    0% {
      transform: scale(0.9);
    }
    50% {
      transform: scale(1.3);
    }
    100% {
      transform: scale(0.9);
    }
  }
`
