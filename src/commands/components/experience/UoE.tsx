import { Grey } from '../utils/Grey'
import { Headline } from '../utils/Headline'
import { LinkCards } from '../utils/NavCards'
import { Breadcrumb } from '../../../components/Breadcrumb.tsx'
import { breadcrumbLinks } from './index.tsx'

export function UoE() {
  return (
    <>
      <Breadcrumb links={breadcrumbLinks} />
      <Headline>UoE School of Engineering (2019)</Headline>
      <div>
        <Grey>Technologies: VueJS, Vuex, JSON API, jsonapi-vuex, pyramid-jsonapi</Grey>
      </div>
      <br />
      <div>
        A 3-month long internship for the School of Engineering at the University of Edinburgh, in
        which I worked with the IT Team to build the foundations of the new user interface for
        various database management related internal applications. The component that I was in
        charge of would be capable of making complex queries, displaying results in a modular and
        configurable way, and editing field values and relationships robustly and intuitively,
        amongst other things. The main challenge was to create this component to be highly
        configurable for a wide variety of applications including a staff and student account and
        relationship management system, a desk allocation system, and a software license tracking
        system. These applications were to be developed by other teams at the School of Engineering
        and so I was working closely with them to fulfill the requirements.
      </div>
      <br />
      <div>Links:</div>
      <LinkCards
        links={[
          ['Slides showing the main features', 'https://docs.google.com/presentation/d/1hC0ARHAVeDWvg32CgGt-9TvGQ4KT9Dvw-lKLDy_WSjg', 'docs.google.com/presentation'],
          ['Component on GitHub', 'https://github.com/uoe-eng/SearchListDetail-Component'],
          ['JSON:API specification', 'https://jsonapi.org'],
          ['pyramid-jsonapi', 'https://github.com/colinhiggs/pyramid-jsonapi'],
          ['jsonapi-vuex', 'https://github.com/mrichar1/jsonapi-vuex'],
        ]}
      />
    </>
  )
}
