import { Grey } from '../utils/Grey.tsx'
import { Headline } from '../utils/Headline.tsx'
import { LinkCards } from '../utils/NavCards'
import { Breadcrumb } from '../../../components/Breadcrumb.tsx'
import { breadcrumbLinks } from './index.tsx'

export function ImageLine() {
  return (
    <>
      <Breadcrumb links={breadcrumbLinks} />
      <Headline>Image-Line (2026 - Now)</Headline>
      <div>
        <Grey>Technologies: React, TS, MobX-State-Tree</Grey>
      </div>
      <br />
      <div>
        Front End Web Software Engineer on FL Studio Web, the new browser-based version of the FL
        Studio digital audio workstation.
      </div>
      <br />
      <div>Links:</div>
      <LinkCards
        links={[
          ['FL Studio Web', 'https://fl.studio/'],
          ['Image-Line website', 'https://www.image-line.com/'],
        ]}
      />
    </>
  )
}
