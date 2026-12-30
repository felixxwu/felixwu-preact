import { h, render } from 'preact'
import { App } from './app.tsx'
import { Laptop3D } from './laptop3d/Laptop3D.tsx'
import { setup } from 'goober'

setup(h)

render(<App LaptopView={Laptop3D} />, document.getElementById('app')!)
