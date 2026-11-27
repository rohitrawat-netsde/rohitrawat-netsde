import { useState, type FormEvent } from 'react';
import type { Sprint, SprintStatus } from '../../data/adminPortal';
import {
  createSprintThunk,
  removeSprintThunk,
  selectSprints,
  selectTasks,
  setActiveTab,
  setTaskSprintFilter,
  updateSprintStatusThunk,
  updateTaskPatchThunk,
} from '../../store/adminSlice';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { Button, Card, Input, Select, Tag } from '../ui';

export function JiraSprintsPanel() {
  const dispatch = useAppDispatch();
  const sprints = useAppSelector(selectSprints);
  const tasks = useAppSelector(selectTasks);

  const [name, setName] = useState('');
  const [goal, setGoal] = useState('');
  const [startDate, setStartDate] = useState('2026-11-28');
  const [endDate, setEndDate] = useState('2026-12-12');
  const [status, setStatus] = useState<SprintStatus>('Planned');

  const handleCreateSprint = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await dispatch(
      createSprintThunk({
        name: name.trim(),
        goal: goal.trim() || 'Sprint execution and delivery milestone.',
        startDate,
        endDate,
        status,
        createdAt: Date.now(),
      }),
    );
    setName('');
    setGoal('');
  };

  const backlogTasks = tasks.filter((t) => t.sprintId === 'backlog');

  const openSprintInBoard = (sprintId: string) => {
    dispatch(setTaskSprintFilter(sprintId));
    dispatch(setActiveTab('board'));
  };

  return (
    <div className="portal-stack">
      <div className="admin-forms-grid">
        <Card>
          <h3>Create Jira Sprint</h3>
          <form className="contact-form" onSubmit={handleCreateSprint}>
            <Input
              label="Sprint Name"
              placeholder="e.g. Sprint 3 · Microservices & CI/CD"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Input
              label="Sprint Goal"
              placeholder="Deliver tested API endpoints and board automation"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
            />
            <div className="admin-two-col">
              <Input
                label="Start Date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
              <Input
                label="End Date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
            <Select
              label="Initial Status"
              value={status}
              onChange={(e) => setStatus(e.target.value as SprintStatus)}
              options={[
                { label: 'Planned', value: 'Planned' },
                { label: 'Active', value: 'Active' },
                { label: 'Completed', value: 'Completed' },
              ]}
            />
            <div className="actions">
              <Button type="submit" size="sm" variant="primary">
                Create Sprint +
              </Button>
            </div>
          </form>
        </Card>

        <Card>
          <h3>Backlog Queue ({backlogTasks.length} items)</h3>
          <p className="skill-summary">
            Assign unscheduled work items directly into an active or planned
            sprint.
          </p>
          {backlogTasks.length === 0 ? (
            <p className="ui-table-empty">
              All work items are currently assigned to sprints.
            </p>
          ) : (
            <div className="backlog-list">
              {backlogTasks.map((task) => (
                <div className="backlog-item" key={task.id}>
                  <div>
                    <div className="backlog-title">
                      <Tag>{task.code}</Tag>
                      <strong>{task.title}</strong>
                    </div>
                    <div className="ui-hint">
                      {task.cadence} · {task.priority} · {task.points} pts
                    </div>
                  </div>
                  <Select
                    aria-label={`Assign ${task.code} to sprint`}
                    value={task.sprintId}
                    onChange={(e) =>
                      void dispatch(
                        updateTaskPatchThunk({
                          id: task.id,
                          patch: { sprintId: e.target.value },
                        }),
                      )
                    }
                    options={[
                      { label: 'Backlog', value: 'backlog' },
                      ...sprints.map((s) => ({ label: s.name, value: s.id })),
                    ]}
                  />
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <div className="sprint-list">
        {sprints.map((sprint: Sprint) => {
          const sprintTasks = tasks.filter((t) => t.sprintId === sprint.id);
          const totalPoints = sprintTasks.reduce((sum, t) => sum + t.points, 0);
          const doneTasks = sprintTasks.filter((t) => t.status === 'Done');
          const donePoints = doneTasks.reduce((sum, t) => sum + t.points, 0);
          const pct =
            totalPoints > 0 ? Math.round((donePoints / totalPoints) * 100) : 0;

          return (
            <Card key={sprint.id} className="sprint-card">
              <div className="sprint-head">
                <div>
                  <div className="sprint-badges">
                    <Tag>{sprint.status}</Tag>
                    <span className="ui-hint">
                      {sprint.startDate} → {sprint.endDate}
                    </span>
                  </div>
                  <h3>{sprint.name}</h3>
                  <p className="skill-summary">{sprint.goal}</p>
                </div>

                <div className="sprint-actions">
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => openSprintInBoard(sprint.id)}
                  >
                    Open in Board ↗
                  </Button>
                  {sprint.status === 'Planned' ? (
                    <Button
                      size="sm"
                      onClick={() =>
                        void dispatch(
                          updateSprintStatusThunk({
                            id: sprint.id,
                            status: 'Active',
                          }),
                        )
                      }
                    >
                      Start Sprint
                    </Button>
                  ) : null}
                  {sprint.status === 'Active' ? (
                    <Button
                      size="sm"
                      onClick={() =>
                        void dispatch(
                          updateSprintStatusThunk({
                            id: sprint.id,
                            status: 'Completed',
                          }),
                        )
                      }
                    >
                      Complete Sprint
                    </Button>
                  ) : null}
                  <Button
                    size="sm"
                    onClick={() => void dispatch(removeSprintThunk(sprint.id))}
                  >
                    Delete
                  </Button>
                </div>
              </div>

              <div className="progress-wrap">
                <div className="progress-labels">
                  <span>
                    {doneTasks.length}/{sprintTasks.length} issues done
                  </span>
                  <span>
                    {donePoints}/{totalPoints} story pts ({pct}%)
                  </span>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
