import { Headline } from './utils/Headline'
import { Table } from './utils/Table'
import { Breadcrumb } from '../../components/Breadcrumb.tsx'

export function Skills() {
  return (
    <>
      <Breadcrumb />
      <Headline>Technical Skills</Headline>
      <Table
        data={[
          ['Most proficient:', 'TS/JS, React, NextJS, GraphQL'],
          ['Familiar:', 'Vue, Python, Java, C#, PHP'],
        ]}
      />
      <br />
    </>
  )
}
