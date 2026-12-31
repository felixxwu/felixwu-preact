import { Headline } from '../utils/Headline'
import { NavCards } from '../utils/NavCards'
import { Breadcrumb, BreadcrumbLinks } from '../../../components/Breadcrumb.tsx'

export const breadcrumbLinks: BreadcrumbLinks = [
  { label: 'Work Experience', command: 'experience' },
]

export function WorkExperience() {
  return (
    <>
      <Breadcrumb />
      <Headline>Work Experience</Headline>
      <NavCards
        cards={[
          {
            command: 'imageline',
            title: 'Image-Line, 2026 - Now',
            text: 'Front End Web Software Engineer - Working on FL Studio Web.',
            note: '[React, TS, MobX-State-Tree]',
          },
          {
            command: 'shipserv',
            title: 'ShipServ, 2022 - 2026',
            text: 'Frontend developer',
            note: '[NextJS, TS, GraphQL]',
          },
          {
            command: 'aspectfs',
            title: 'Aspect FS, 2020',
            text: 'Freelance Software Developer - Created a platform to optimise face-to-face fundraising campaigns.',
            note: '[React, TS, Firebase, Jest]',
          },
          {
            command: 'twosimple',
            title: '2Simple, 2020 - 2022',
            text: 'Frontend Developer - Took ownership over some large apps on the platform with positive feedback on releases',
            note: '[VueJS, TS, jQuery, Node]',
          },
          {
            command: 'uoe',
            title: 'UoE School of Engineering, 2019',
            text: 'IT Team Intern - Created a Vue component used for many database management related internal applications.',
            note: '[VueJS, REST]',
          },
        ]}
      />
    </>
  )
}
