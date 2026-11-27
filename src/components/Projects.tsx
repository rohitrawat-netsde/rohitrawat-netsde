import type { ProjectConcept } from '../data/portfolio';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  selectCategories,
  selectFilteredProjects,
  selectProjectsView,
  selectSearchQuery,
  selectSelectedCategory,
  setProjectsView,
  setSearchQuery,
  setSelectedCategory,
} from '../store/portfolioSlice';
import { openModal } from '../store/uiSlice';
import {
  Button,
  Card,
  Input,
  SectionHeader,
  Table,
  Tag,
  TagList,
  type TableColumn,
} from './ui';

export function Projects() {
  const dispatch = useAppDispatch();
  const categories = useAppSelector(selectCategories);
  const selectedCategory = useAppSelector(selectSelectedCategory);
  const searchQuery = useAppSelector(selectSearchQuery);
  const projectsView = useAppSelector(selectProjectsView);
  const filteredProjects = useAppSelector(selectFilteredProjects);

  const openProjectModal = (project: ProjectConcept) => {
    dispatch(
      openModal({
        eyebrow: `${project.category} · ${project.code}`,
        title: project.title,
        description: `${project.description} ${project.architectureSummary}`,
        sections: [
          {
            heading: 'Key Capabilities & Workflows',
            items: project.capabilities,
          },
        ],
        tags: project.stack,
        note: project.note,
      }),
    );
  };

  const projectColumns: TableColumn<ProjectConcept>[] = [
    {
      key: 'code',
      header: 'Code',
      width: '80px',
      render: (project) => <strong>{project.code}</strong>,
    },
    {
      key: 'title',
      header: 'Concept',
      render: (project) => (
        <div>
          <strong>{project.title}</strong>
          <p className="skill-summary">{project.description}</p>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Domain',
      width: '120px',
      render: (project) => <Tag>{project.category}</Tag>,
    },
    {
      key: 'stack',
      header: 'Architecture Stack',
      render: (project) => <TagList tags={project.stack} />,
    },
    {
      key: 'action',
      header: 'Details',
      align: 'right',
      width: '140px',
      render: (project) => (
        <Button size="sm" onClick={() => openProjectModal(project)}>
          View ↗
        </Button>
      ),
    },
  ];

  return (
    <section id="projects" className="reveal">
      <SectionHeader
        eyebrow="03 / Selected concepts"
        title="Ideas turned into systems."
        lead="Detailed architecture and portfolio project concepts spanning automotive catalogs, warranty workflows, mortgage origination, and enterprise tooling."
      />

      <div className="projects-toolbar">
        <div className="filters" id="filters">
          {categories.map((category) => (
            <Button
              key={category}
              variant="filter"
              active={selectedCategory === category}
              onClick={() => dispatch(setSelectedCategory(category))}
            >
              {category}
            </Button>
          ))}
        </div>

        <div className="projects-controls">
          <Input
            containerClassName="projects-search"
            aria-label="Search project concepts"
            placeholder="Search by title or tech..."
            value={searchQuery}
            onChange={(e) => dispatch(setSearchQuery(e.target.value))}
            rightAdornment={
              searchQuery ? (
                <Button
                  size="sm"
                  onClick={() => dispatch(setSearchQuery(''))}
                  aria-label="Clear search"
                >
                  Clear
                </Button>
              ) : null
            }
          />
          <div className="view-switch" role="group" aria-label="Projects layout">
            <Button
              size="sm"
              active={projectsView === 'cards'}
              onClick={() => dispatch(setProjectsView('cards'))}
            >
              Cards
            </Button>
            <Button
              size="sm"
              active={projectsView === 'table'}
              onClick={() => dispatch(setProjectsView('table'))}
            >
              Table
            </Button>
          </div>
        </div>
      </div>

      {projectsView === 'table' ? (
        <Card>
          <Table
            columns={projectColumns}
            data={filteredProjects}
            rowKey={(project) => project.title}
            emptyMessage="No project concepts match your current filter and search."
          />
        </Card>
      ) : filteredProjects.length === 0 ? (
        <Card>
          <p className="ui-table-empty">
            No project concepts match your current filter and search.
          </p>
        </Card>
      ) : (
        <div className="grid" id="projectsGrid">
          {filteredProjects.map((project) => (
            <Card as="article" className="project-card" key={project.title}>
              <div className="project-art">{project.code}</div>
              <div>
                <Tag>{project.category}</Tag>
              </div>
              <h3>{project.title}</h3>
              <p>{project.description}</p>
              <p className="project-arch">{project.architectureSummary}</p>
              <TagList tags={project.stack} />
              <div className="project-actions">
                <Button onClick={() => openProjectModal(project)}>
                  View concept ↗
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
