import { useState, type ReactNode } from 'react';
import { WORK_ITEM_STATUSES, type WorkItemStatus } from '../data/adminPortal';
import { isRealtimeDbConfigured } from '../lib/firebase';
import {
  seedAdminDataThunk,
  selectAdminRtdbSeeded,
  selectAdminTab,
  selectBlogs,
  selectDailyLogs,
  selectSprints,
  selectTasks,
  selectTopics,
  setActiveTab,
  updateTaskPatchThunk,
  updateTopicPatchThunk,
  type AdminPortalTab,
} from '../store/adminSlice';
import {
  logout,
  selectAuthUser,
  selectInquiries,
  selectIsAuthenticated,
} from '../store/authSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  seedPortfolioThunk,
  selectProjects,
  selectRtdbError,
  selectRtdbProjectsSeeded,
  selectRtdbStatus,
} from '../store/portfolioSlice';
import { AzureTaskBoardPanel } from './admin/AzureTaskBoardPanel';
import { BlogsCrudPanel } from './admin/BlogsCrudPanel';
import { DailyManagerPanel } from './admin/DailyManagerPanel';
import { JiraSprintsPanel } from './admin/JiraSprintsPanel';
import { PortfolioManagerPanel } from './admin/PortfolioManagerPanel';
import { TopicChecklistPanel } from './admin/TopicChecklistPanel';
import { Button, Card, Tag } from './ui';

interface AdminSectionProps {
  onBackToPortfolio?: () => void;
}

interface NavItem {
  id: AdminPortalTab;
  label: string;
  subtitle: string;
  icon: ReactNode;
}

function DashboardIcon({ path }: { path: string }) {
  return (
    <svg className="dash-nav-icon" viewBox="0 0 20 20" fill="none">
      <path
        d={path}
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const PORTAL_NAV: NavItem[] = [
  {
    id: 'overview',
    label: 'Dashboard Overview',
    subtitle: 'KPIs, active sprint & daily summary',
    icon: (
      <DashboardIcon path="M3 3h6v6H3V3zm8 0h6v4h-6V3zM3 11h6v6H3v-6zm8-2h6v8h-6V9z" />
    ),
  },
  {
    id: 'sprints',
    label: 'Jira Sprints',
    subtitle: 'Sprint planning, velocity & backlog',
    icon: (
      <DashboardIcon path="M10 3a7 7 0 1 0 7 7M10 6v4l3 2M14 3h3v3" />
    ),
  },
  {
    id: 'board',
    label: 'Azure Task Board',
    subtitle: 'Daily/weekly Kanban, drag & drop',
    icon: (
      <DashboardIcon path="M3 4h4v12H3V4zm5.5 0h3v8h-3V4zM13 4h4v10h-4V4z" />
    ),
  },
  {
    id: 'topics',
    label: 'Topic Checklist',
    subtitle: 'Tracked topics, subtopics & notes',
    icon: (
      <DashboardIcon path="M4 5.5l1.5 1.5L8 4.5M10 6h6M4 10.5l1.5 1.5L8 9.5M10 11h6M4 15.5l1.5 1.5L8 14.5M10 16h6" />
    ),
  },
  {
    id: 'daily',
    label: 'Daily Log',
    subtitle: 'What I did, next & revised',
    icon: (
      <DashboardIcon path="M5 3h10a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zm2 4h6m-6 3h6m-6 3h4" />
    ),
  },
  {
    id: 'blogs',
    label: 'Blogs & Hinglish Docs',
    subtitle: 'Course-wise C#, SQL, .NET, JS, React',
    icon: (
      <DashboardIcon path="M4 4h9l3 3v9H4V4zm9 0v3h3M7 10h6M7 13h6" />
    ),
  },
  {
    id: 'portfolio',
    label: 'Portfolio & Inquiries',
    subtitle: 'Projects, resume header & leads',
    icon: (
      <DashboardIcon path="M3 6h14v10H3V6zm4-2h6v2H7V4zm0 6h6" />
    ),
  },
];

export function AdminSection({ onBackToPortfolio }: AdminSectionProps) {
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const user = useAppSelector(selectAuthUser);
  const activeTab = useAppSelector(selectAdminTab);

  const sprints = useAppSelector(selectSprints);
  const tasks = useAppSelector(selectTasks);
  const topics = useAppSelector(selectTopics);
  const blogs = useAppSelector(selectBlogs);
  const dailyLogs = useAppSelector(selectDailyLogs);
  const projects = useAppSelector(selectProjects);
  const inquiries = useAppSelector(selectInquiries);

  const rtdbStatus = useAppSelector(selectRtdbStatus);
  const rtdbError = useAppSelector(selectRtdbError);
  const portfolioSeeded = useAppSelector(selectRtdbProjectsSeeded);
  const adminSeeded = useAppSelector(selectAdminRtdbSeeded);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [seedNotice, setSeedNotice] = useState<string | null>(null);

  if (!isAuthenticated || !user) {
    return null;
  }

  const activeSprint =
    sprints.find((s) => s.status === 'Active') ?? sprints[0] ?? null;
  const activeSprintTasks = activeSprint
    ? tasks.filter((t) => t.sprintId === activeSprint.id)
    : [];
  const sprintTotalPts = activeSprintTasks.reduce((s, t) => s + t.points, 0);
  const sprintDonePts = activeSprintTasks
    .filter((t) => t.status === 'Done')
    .reduce((s, t) => s + t.points, 0);
  const sprintPct =
    sprintTotalPts > 0 ? Math.round((sprintDonePts / sprintTotalPts) * 100) : 0;

  const doneTasks = tasks.filter((t) => t.status === 'Done').length;
  const dailyTasks = tasks.filter((t) => t.cadence === 'Daily');
  const weeklyTasks = tasks.filter((t) => t.cadence === 'Weekly');
  const checkedTopics = topics.filter((t) => t.checked).length;
  const topicPct =
    topics.length > 0 ? Math.round((checkedTopics / topics.length) * 100) : 0;
  const newInquiries = inquiries.filter((i) => i.status === 'New').length;

  const badgeByTab: Record<AdminPortalTab, string> = {
    overview: 'Live',
    sprints: String(sprints.length),
    board: String(tasks.length),
    topics: `${checkedTopics}/${topics.length}`,
    daily: String(dailyLogs.length),
    blogs: String(blogs.length),
    portfolio: String(inquiries.length),
  };

  const activeNav =
    PORTAL_NAV.find((item) => item.id === activeTab) ?? PORTAL_NAV[0];

  const rtdbBadgeClass =
    rtdbStatus === 'connected'
      ? 'dash-status-dot is-online'
      : rtdbStatus === 'error'
        ? 'dash-status-dot is-error'
        : 'dash-status-dot is-local';

  const rtdbStatusText =
    rtdbStatus === 'connected'
      ? 'RTDB Connected'
      : rtdbStatus === 'connecting'
        ? 'RTDB Connecting...'
        : rtdbStatus === 'error'
          ? `RTDB Error${rtdbError ? `: ${rtdbError}` : ''}`
          : 'Local Mode';

  const needsSeed = isRealtimeDbConfigured && (!portfolioSeeded || !adminSeeded);

  const handleSeedAll = async () => {
    await Promise.all([
      dispatch(seedPortfolioThunk()),
      dispatch(seedAdminDataThunk()),
    ]);
    setSeedNotice(
      'Synced Sprints, Azure Tasks, Topic Checklist, Projects, and Resume metadata to Firebase Realtime Database.',
    );
  };

  const selectTab = (tab: AdminPortalTab) => {
    dispatch(setActiveTab(tab));
    setSidebarOpen(false);
  };

  return (
    <div className="dash-shell" id="admin">
      {sidebarOpen ? (
        <div
          className="dash-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      ) : null}

      <aside
        className={sidebarOpen ? 'dash-sidebar is-open' : 'dash-sidebar'}
        aria-label="Admin sidebar navigation"
      >
        <div className="dash-brand">
          <span className="logo-orb" aria-hidden="true">
            <span className="logo-ring" />
            <span className="logo-letters">RR</span>
          </span>
          <div>
            <div className="dash-brand-title">Rohit Rawat</div>
            <div className="dash-brand-sub">Admin Dashboard · /myadmin</div>
          </div>
        </div>

        <div className="dash-nav-label">Workspace</div>
        <nav className="dash-nav" aria-label="Portal modules">
          {PORTAL_NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              className={
                activeTab === item.id
                  ? 'dash-nav-item is-active'
                  : 'dash-nav-item'
              }
              onClick={() => selectTab(item.id)}
            >
              <span className="dash-nav-left">
                {item.icon}
                <span>{item.label}</span>
              </span>
              <span className="dash-nav-badge">{badgeByTab[item.id]}</span>
            </button>
          ))}
        </nav>

        <div className="dash-sidebar-footer">
          <div className="dash-rtdb-pill">
            <span className={rtdbBadgeClass} aria-hidden="true" />
            <span>{rtdbStatusText}</span>
          </div>

          {needsSeed ? (
            <Button
              size="sm"
              variant="primary"
              className="dash-full-btn"
              onClick={() => void handleSeedAll()}
            >
              Sync Sample Data to RTDB
            </Button>
          ) : null}

          {onBackToPortfolio ? (
            <Button
              size="sm"
              className="dash-full-btn"
              onClick={onBackToPortfolio}
            >
              ← Public Portfolio
            </Button>
          ) : null}

          <Button
            size="sm"
            className="dash-full-btn"
            onClick={() => dispatch(logout())}
          >
            Sign Out
          </Button>
        </div>
      </aside>

      <div className="dash-main">
        <header className="dash-topbar">
          <div className="dash-topbar-left">
            <Button
              size="sm"
              className="dash-menu-btn"
              aria-label="Toggle navigation menu"
              onClick={() => setSidebarOpen((open) => !open)}
            >
              ☰ Menu
            </Button>
            <div>
              <div className="dash-breadcrumb">
                Admin Portal / <span>{activeNav.label}</span>
              </div>
              <h1 className="dash-page-title">{activeNav.label}</h1>
            </div>
          </div>

          <div className="dash-topbar-right">
            <div className="dash-user-chip">
              <span className="dash-avatar" aria-hidden="true">
                {user.username.slice(0, 2).toUpperCase()}
              </span>
              <div>
                <div className="dash-user-name">{user.username}</div>
                <div className="dash-user-role">
                  {user.role} · {user.loggedInAt}
                </div>
              </div>
            </div>
            <Button
              size="sm"
              variant="primary"
              onClick={() => selectTab('board')}
            >
              + Task Board
            </Button>
          </div>
        </header>

        <main className="dash-content">
          {seedNotice ? <p className="modal-note">{seedNotice}</p> : null}

          {activeTab === 'overview' ? (
            <div className="portal-stack">
              <div className="dash-kpi-grid">
                <Card className="dash-kpi-card">
                  <div className="dash-kpi-top">
                    <span className="eyebrow">Active Sprint</span>
                    <Tag>{activeSprint?.status ?? 'None'}</Tag>
                  </div>
                  <div className="dash-kpi-value">
                    {sprintDonePts}/{sprintTotalPts} <span>pts</span>
                  </div>
                  <div className="dash-kpi-sub">
                    {activeSprint ? activeSprint.name : 'No active sprint'}
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${sprintPct}%` }}
                    />
                  </div>
                </Card>

                <Card className="dash-kpi-card">
                  <div className="dash-kpi-top">
                    <span className="eyebrow">Azure Task Board</span>
                    <Tag>{doneTasks} Done</Tag>
                  </div>
                  <div className="dash-kpi-value">
                    {tasks.length} <span>items</span>
                  </div>
                  <div className="dash-kpi-sub">
                    {dailyTasks.length} Daily · {weeklyTasks.length} Weekly tasks
                  </div>
                </Card>

                <Card className="dash-kpi-card">
                  <div className="dash-kpi-top">
                    <span className="eyebrow">Topic Checklist</span>
                    <Tag>{topicPct}%</Tag>
                  </div>
                  <div className="dash-kpi-value">
                    {checkedTopics}/{topics.length} <span>tracked</span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${topicPct}%` }}
                    />
                  </div>
                </Card>

                <Card className="dash-kpi-card">
                  <div className="dash-kpi-top">
                    <span className="eyebrow">Portfolio &amp; Leads</span>
                    <Tag>{newInquiries} New</Tag>
                  </div>
                  <div className="dash-kpi-value">
                    {projects.length} <span>projects</span>
                  </div>
                  <div className="dash-kpi-sub">
                    {inquiries.length} visitor inquiries in RTDB
                  </div>
                </Card>
              </div>

              <div className="dash-overview-grid">
                <Card className="dash-widget">
                  <div className="dash-widget-head">
                    <div>
                      <h3>Daily Focus Tasks</h3>
                      <p className="skill-summary">
                        Quick status updates synced to Firebase Realtime DB.
                      </p>
                    </div>
                    <Button size="sm" onClick={() => selectTab('board')}>
                      View All ↗
                    </Button>
                  </div>

                  <div className="dash-widget-list">
                    {dailyTasks.slice(0, 5).map((task) => (
                      <div className="dash-mini-row" key={task.id}>
                        <div>
                          <div className="backlog-title">
                            <Tag>{task.code}</Tag>
                            <strong>{task.title}</strong>
                          </div>
                          <div className="ui-hint">
                            {task.priority} · {task.points} pts · Due{' '}
                            {task.dueDate}
                          </div>
                        </div>
                        <select
                          className="ui-select ui-select-sm"
                          aria-label={`Status for ${task.code}`}
                          value={task.status}
                          onChange={(e) =>
                            void dispatch(
                              updateTaskPatchThunk({
                                id: task.id,
                                patch: {
                                  status: e.target.value as WorkItemStatus,
                                },
                              }),
                            )
                          }
                        >
                          {WORK_ITEM_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                </Card>

                <Card className="dash-widget">
                  <div className="dash-widget-head">
                    <div>
                      <h3>Topic Checklist Snapshot</h3>
                      <p className="skill-summary">
                        Toggle completed engineering topics directly.
                      </p>
                    </div>
                    <Button size="sm" onClick={() => selectTab('topics')}>
                      Full Checklist ↗
                    </Button>
                  </div>

                  <div className="dash-widget-list">
                    {topics.slice(0, 5).map((topic) => (
                      <div className="dash-mini-row" key={topic.id}>
                        <label className="dash-mini-check">
                          <input
                            type="checkbox"
                            checked={topic.checked}
                            onChange={() =>
                              void dispatch(
                                updateTopicPatchThunk({
                                  id: topic.id,
                                  patch: {
                                    checked: !topic.checked,
                                    trackedDate: new Date()
                                      .toISOString()
                                      .slice(0, 10),
                                  },
                                }),
                              )
                            }
                          />
                          <span>
                            <strong>{topic.title}</strong>
                            <span className="ui-hint">
                              {topic.category} · {topic.confidence}
                            </span>
                          </span>
                        </label>
                        <Tag>{topic.checked ? 'Done' : 'Pending'}</Tag>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            </div>
          ) : null}

          {activeTab === 'sprints' ? <JiraSprintsPanel /> : null}
          {activeTab === 'board' ? <AzureTaskBoardPanel /> : null}
          {activeTab === 'topics' ? <TopicChecklistPanel /> : null}
          {activeTab === 'daily' ? <DailyManagerPanel /> : null}
          {activeTab === 'blogs' ? <BlogsCrudPanel /> : null}
          {activeTab === 'portfolio' ? <PortfolioManagerPanel /> : null}
        </main>
      </div>
    </div>
  );
}
