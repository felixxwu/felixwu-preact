import { Grey } from '../utils/Grey'
import { Headline } from '../utils/Headline'
import { LinkCards } from '../utils/NavCards'
import { Breadcrumb } from '../../../components/Breadcrumb.tsx'
import { breadcrumbLinks } from './index.tsx'

export function AspectFS() {
  return (
    <>
      <Breadcrumb links={breadcrumbLinks} />
      <Headline>AspectFS (2020)</Headline>
      <div>
        <Grey>Technologies: React, TypeScript, Firebase, Jest</Grey>
      </div>
      <br />
      <div>
        Aspect FS is a face-to-face fundraising agency that offer a variety of services for
        charities and their campaigns.
      </div>
      <br />
      <div>
        As well as redesigning their landing page, I created a platform to optimise their
        fundraising operations. Running costs were significantly cut compared to the previous system
        by integrating more cost-effective API services, while retaining and extending
        functionality.
      </div>
      <br />
      <div>Links:</div>
      <LinkCards
        links={[
          ['Help page, with screenshots', 'https://aspectfs.co.uk/help'],
          ['Landing page', 'https://aspectfs.co.uk/'],
        ]}
      />
    </>
  )
}
