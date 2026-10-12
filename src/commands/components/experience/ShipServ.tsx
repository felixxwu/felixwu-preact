import { ExternalLink } from '../utils/ExternalLink.tsx'
import { Grey } from '../utils/Grey.tsx'
import { Headline } from '../utils/Headline.tsx'
import { Breadcrumb } from '../../../components/Breadcrumb.tsx'
import { breadcrumbLinks } from './index.tsx'

export function ShipServ() {
  return (
    <>
      <Breadcrumb links={breadcrumbLinks} />
      <Headline>ShipServ (2022 - 2026)</Headline>
      <div>
        <Grey>Technologies: NextJS, TS, GraphQL</Grey>
      </div>
      <br />
      <ul>
        <li>
          Lead the front end effort in a team of 3 to upgrade the "Invoices" feature, which is a
          part of the company's main revenue generator, adding new AI tools and functionality that
          existing high-profile clients have been asking for.
        </li>
        <br />
        <li>
          Lead a team of 5 to deliver the new "Supplier Vetting" project, which attracted many new
          clients to onboard onto the plat­form by offering large time saving potential for
          networking and admin.
        </li>
      </ul>
      <div>Links:</div>
      <ul>
        <li>
          <ExternalLink url='https://www.shipserv.com/'>shipserv.com</ExternalLink>
        </li>
        <li>
          <ExternalLink url='https://www.linkedin.com/company/shipserv/'>
            linkedin.com/company/shipserv
          </ExternalLink>
        </li>
      </ul>
    </>
  )
}
