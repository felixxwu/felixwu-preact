import { h, render } from 'preact'
import { App } from './app.tsx'
import { Laptop } from './components/Laptop.tsx'
import { setup } from 'goober'

setup(h)

render(<App LaptopView={Laptop} />, document.getElementById('app')!)
