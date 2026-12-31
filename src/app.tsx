import './styles.css'
import './lexend.css'
import { laptopWidth } from './utils/signals'
import { Provider } from './components/Provider'
import { Laptop3D } from './laptop3d/Laptop3D'
import { PlainScreen } from './components/PlainScreen'
import { mobileWidth } from './utils/consts'
import { Screen } from './components/Screen'
import { styled } from 'goober'

export function App() {
  return (
    <Provider>
      {laptopWidth.value < mobileWidth ? (
        <PlainScreen children={<Screen />} />
      ) : (
        <LaptopContainer>
          <Laptop3D children={<Screen />} />
        </LaptopContainer>
      )}
    </Provider>
  )
}

const LaptopContainer = styled('div')`
  position: absolute;
  width: 100vw;
  height: 100svh;
  display: flex;
  justify-content: center;
  align-items: center;
`
