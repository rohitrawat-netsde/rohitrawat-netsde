import { useEffect, useState, type FormEvent } from 'react';
import type { ProjectCategory, ProjectConcept } from '../../data/portfolio';
import { isRealtimeDbConfigured } from '../../lib/firebase';
import {
  removeInquiryThunk,
  selectInquiries,
  toggleInquiryStatusThunk,
  type ContactInquiry,
} from '../../store/authSlice';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  removeProjectThunk,
  saveProjectThunk,
  saveResumeMetaThunk,
  selectProjects,
  selectResumeContent,
} from '../../store/portfolioSlice';
import {
  Button,
  Card,
  Input,
  Table,
  Tag,
  TagList,
  type TableColumn,
} from '../ui';

type EditableCategory = Exclude<ProjectCategory, 'All'>;
const EDITABLE_CATEGORIES: EditableCategory[] = [
  'Automotive',
  'Finance',
  'Enterprise',
];

export function PortfolioManagerPanel() {
  const dispatch = useAppDispatch();
  const projects = useAppSelector(selectProjects);
  const inquiries = useAppSelector(selectInquiries);
  const resume = useAppSelector(selectResumeContent);

  const [resumeTitle, setResumeTitle] = useState(resume.title);
  const [experienceBadge, setExperienceBadge] = useState(
    resume.experienceBadge,
  );
  const [title, setTitle] = useState('');
  const [code, setCode] = useState('');
  const [category, setCategory] = useState<EditableCategory>('Enterprise');
  const [description, setDescription] = useState('');
  const [stackInput, setStackInput] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    setResumeTitle(resume.title);
    setExperienceBadge(resume.experienceBadge);
  }, [resume.title, resume.experienceBadge]);

  const handleSaveResumeMeta = async (e: FormEvent) => {
    e.preventDefault();
    if (!resumeTitle.trim() || !experienceBadge.trim()) return;
    await dispatch(
      saveResumeMetaThunk({
        title: resumeTitle.trim(),
        experienceBadge: experienceBadge.trim(),
      }),
    );
    setNotice(
      isRealtimeDbConfigured
        ? 'Saved hero resume header to Firebase Realtime Database.'
        : 'Updated hero resume header locally.',
    );
  };

  const handleAddProject = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      setNotice('Project title and description are required.');
      return;
    }

    const parsedStack = stackInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const nextCode =
      code.trim().toUpperCase() ||
      title
        .trim()
        .split(/\s+/)
        .map((word) => word[0])
        .join('')
        .slice(0, 3)
        .toUpperCase();

    await dispatch(
      saveProjectThunk({
        title: title.trim(),
        category,
        code: nextCode,
        description: description.trim(),
        architectureSummary:
          'Managed via Firebase Realtime Database and Redux Toolkit.',
        capabilities: [
          'Synced in real time through the authenticated Admin console.',
        ],
        stack:
          parsedStack.length > 0
            ? parsedStack
            : ['ASP.NET Core', 'React', 'TypeScript'],
        note: isRealtimeDbConfigured
          ? 'Stored in Firebase Realtime Database.'
          : 'Stored in local session state.',
      }),
    );

    setTitle('');
    setCode('');
    setDescription('');
    setStackInput('');
    setNotice(
      isRealtimeDbConfigured
        ? `Saved "${title.trim()}" to Firebase Realtime Database.`
        : `Added "${title.trim()}" locally.`,
    );
  };

  const projectColumns: TableColumn<ProjectConcept>[] = [
    {
      key: 'code',
      header: 'Code',
      width: '72px',
      render: (project) => <strong>{project.code}</strong>,
    },
    {
      key: 'title',
      header: 'Project',
      render: (project) => (
        <div>
          <strong>{project.title}</strong>
          <p className="skill-summary">{project.description}</p>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      width: '120px',
      render: (project) => <Tag>{project.category}</Tag>,
    },
    {
      key: 'stack',
      header: 'Stack',
      render: (project) => <TagList tags={project.stack} />,
    },
    {
      key: 'actions',
      header: 'Action',
      align: 'right',
      width: '110px',
      render: (project) => (
        <Button
          size="sm"
          onClick={() =>
            void dispatch(removeProjectThunk(project.id ?? project.title))
          }
        >
          Remove
        </Button>
      ),
    },
  ];

  const inquiryColumns: TableColumn<ContactInquiry>[] = [
    {
      key: 'name',
      header: 'Sender',
      render: (inq) => (
        <div>
          <strong>{inq.name}</strong>
          <div className="ui-hint">{inq.email}</div>
        </div>
      ),
    },
    {
      key: 'subject',
      header: 'Topic',
      render: (inq) => inq.subject,
    },
    {
      key: 'createdAt',
      header: 'Received',
      width: '120px',
      render: (inq) => inq.createdAt,
    },
    {
      key: 'status',
      header: 'Status',
      width: '110px',
      render: (inq) => <Tag>{inq.status}</Tag>,
    },
    {
      key: 'actions',
      header: 'Manage',
      align: 'right',
      width: '210px',
      render: (inq) => (
        <div className="admin-row-actions">
          <Button
            size="sm"
            onClick={() => void dispatch(toggleInquiryStatusThunk(inq))}
          >
            {inq.status === 'New' ? 'Mark reviewed' : 'Reopen'}
          </Button>
          <Button
            size="sm"
            onClick={() => void dispatch(removeInquiryThunk(inq.id))}
          >
            Delete
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="portal-stack">
      {notice ? <p className="modal-note">{notice}</p> : null}

      <div className="admin-forms-grid">
        <Card>
          <h3>Update Hero Resume Header</h3>
          <form className="contact-form" onSubmit={handleSaveResumeMeta}>
            <Input
              label="Headline / Role Title"
              value={resumeTitle}
              onChange={(e) => setResumeTitle(e.target.value)}
            />
            <Input
              label="Experience Badge"
              value={experienceBadge}
              onChange={(e) => setExperienceBadge(e.target.value)}
            />
            <div className="actions">
              <Button type="submit" size="sm" variant="primary">
                Save Resume Header
              </Button>
            </div>
          </form>
        </Card>

        <Card>
          <h3>Add Project Concept</h3>
          <form className="contact-form" onSubmit={handleAddProject}>
            <div className="admin-two-col">
              <Input
                label="Title"
                placeholder="e.g. Cloud Telemetry Hub"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <Input
                label="Short Code"
                placeholder="e.g. CTH"
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </div>

            <div className="ui-field">
              <span className="ui-label">Category</span>
              <div className="filters">
                {EDITABLE_CATEGORIES.map((item) => (
                  <Button
                    key={item}
                    size="sm"
                    variant="filter"
                    active={category === item}
                    onClick={() => setCategory(item)}
                  >
                    {item}
                  </Button>
                ))}
              </div>
            </div>

            <Input
              label="Description"
              placeholder="Brief architecture and workflow summary"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <Input
              label="Tech Stack (comma-separated)"
              placeholder="ASP.NET Core, React, SQL Server, Azure"
              value={stackInput}
              onChange={(e) => setStackInput(e.target.value)}
            />
            <div className="actions">
              <Button type="submit" size="sm" variant="primary">
                Add Project +
              </Button>
            </div>
          </form>
        </Card>
      </div>

      <Card className="admin-table-card">
        <h3>Manage Projects</h3>
        <Table
          compact
          columns={projectColumns}
          data={projects}
          rowKey={(project) => project.id ?? project.title}
        />
      </Card>

      <Card className="admin-table-card">
        <h3>Contact Inquiries</h3>
        <Table
          compact
          columns={inquiryColumns}
          data={inquiries}
          rowKey={(inq) => inq.id}
          emptyMessage="No inquiries received yet."
        />
      </Card>
    </div>
  );
}
