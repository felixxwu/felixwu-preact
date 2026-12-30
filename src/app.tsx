import './styles.css'
import './lexend.css'
import { laptopWidth } from './utils/signals'
import { Provider } from './components/Provider'
import { JSX } from 'preact/jsx-runtime'
import { PlainScreen } from './components/PlainScreen'
import { mobileWidth } from './utils/consts'
import { Screen } from './components/Screen'
import { styled } from 'goober'

export function App({ LaptopView }: { LaptopView: (props: { children: JSX.Element }) => JSX.Element }) {
  return (
    <Provider>
      {laptopWidth.value < mobileWidth ? (
        <PlainScreen children={<Screen />} />
      ) : (
        <LaptopContainer>
          <LaptopView children={<Screen />} />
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
