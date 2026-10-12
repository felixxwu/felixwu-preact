import { CommandLink } from './utils/CommandLink'
import { ExternalLink } from './utils/ExternalLink'
import { Table } from './utils/Table'
import { Headline } from './utils/Headline'
import { HR } from './utils/HR'

export function Home(_: string) {
  return (
    <>
      <Headline>Felix Wu</Headline>
      <span>
        Frontend developer at{' '}
        <ExternalLink url='https://www.image-line.com/'>Image-Line</ExternalLink> - familiar with:
        React, TypeScript, NextJS, VueJS, GraphQL and more.
      </span>
      <br />
      <span>
        {new Date().getFullYear() - 2020} years of industry experience with these technologies.
      </span>
      <br />
      <br />
      <Table
        data={[
          [
            'Email:',
            <ExternalLink url='mailto:felixxwu@gmail.com'>felixxwu@gmail.com</ExternalLink>,
          ],
          ['CV:', <ExternalLink url='https://felixwu.me/cv.pdf'>felixwu.me/cv.pdf</ExternalLink>],
          [
            'GitHub:',
            <ExternalLink url='https://github.com/felixxwu'>github.com/felixxwu</ExternalLink>,
          ],
          [
            'LinkedIn:',
            <ExternalLink url='https://linkedin.com/in/felixxwu'>
              linkedin.com/in/felixxwu
            </ExternalLink>,
          ],
        ]}
      />
      <br />
      <div>Navigation:</div>
      <ul>
        <li>
          <CommandLink command='experience'>
            Work Experience (2019 - {new Date().getFullYear()})
          </CommandLink>
        </li>
        <li>
          <CommandLink command='projects'>Personal Projects</CommandLink>
        </li>
        <li>
          <CommandLink command='education'>Education</CommandLink>
        </li>
        <li>
          <CommandLink command='skills'>Technical Skills</CommandLink>
        </li>
      </ul>
      <HR />
      <div>
        Type <CommandLink command='help'>"help"</CommandLink> for a list of available commands, or
        click any link to navigate.
      </div>
      <br />
    </>
  )
}
