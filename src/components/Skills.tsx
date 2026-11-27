import type { SkillGroup } from '../data/portfolio';
import { useAppSelector } from '../store/hooks';
import { selectSkills } from '../store/portfolioSlice';
import { Card, SectionHeader, Table, TagList, type TableColumn } from './ui';

const skillMatrixColumns: TableColumn<SkillGroup>[] = [
  {
    key: 'category',
    header: 'Domain',
    width: '140px',
    render: (row) => <strong>{row.category}</strong>,
  },
  {
    key: 'summary',
    header: 'Engineering Focus',
    render: (row) => row.summary,
  },
  {
    key: 'items',
    header: 'Core Stack',
    render: (row) => <TagList tags={row.items} />,
  },
];

export function Skills() {
  const skills = useAppSelector(selectSkills);

  return (
    <section id="skills" className="reveal">
      <SectionHeader
        eyebrow="02 / Toolbox"
        title="My technical universe."
        lead="Core technologies and architectural practices I use to take enterprise applications from relational schema design to secure, production-ready interfaces."
      />
      <div className="grid" id="skillsGrid">
        {skills.map((group) => (
          <Card as="article" className="skill-card" key={group.category}>
            <h3>{group.category}</h3>
            <p className="skill-summary">{group.summary}</p>
            <TagList tags={group.items} />
          </Card>
        ))}
      </div>

      <Card className="skills-table-card">
        <h3>Technical Capability Matrix</h3>
        <Table
          compact
          columns={skillMatrixColumns}
          data={skills}
          rowKey={(row) => row.category}
          caption="Summary of backend, frontend, database, cloud, security, and engineering disciplines."
        />
      </Card>
    </section>
  );
}
