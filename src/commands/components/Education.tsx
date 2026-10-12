import { ExternalLink } from './utils/ExternalLink'
import { Headline } from './utils/Headline'
import { Breadcrumb } from '../../components/Breadcrumb.tsx'

export function Education() {
  return (
    <>
      <Breadcrumb />
      <Headline>Education</Headline>
      <div>Computer Science BEng Hons (First Class)</div>
      <div>University of Edinburgh</div>
      <div>
        Thesis: Neural network jazz chord generator{' '}
        <ExternalLink url='https://felixwu.me/chords'>felixwu.me/chords</ExternalLink>
      </div>
      <br />
    </>
  )
}
