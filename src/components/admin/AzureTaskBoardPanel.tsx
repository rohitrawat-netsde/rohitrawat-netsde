import { useState, type FormEvent } from 'react';
import {
  WORK_ITEM_PRIORITIES,
  WORK_ITEM_STATUSES,
  WORK_ITEM_TYPES,
  type WorkItem,
  type WorkItemCadence,
  type WorkItemPriority,
  type WorkItemStatus,
  type WorkItemType,
} from '../../data/adminPortal';
import {
  createTaskThunk,
  removeTaskThunk,
  selectBoardViewMode,
  selectFilteredTasks,
  selectPaginatedTasks,
  selectSprints,
  selectTaskCadenceFilter,
  selectTaskPage,
  selectTaskPageSize,
  selectTaskPriorityFilter,
  selectTaskSearchQuery,
  selectTaskSprintFilter,
  selectTaskStatusFilter,
  setBoardViewMode,
  setTaskCadenceFilter,
  setTaskPage,
  setTaskPageSize,
  setTaskPriorityFilter,
  setTaskSearchQuery,
  setTaskSprintFilter,
  setTaskStatusFilter,
  updateTaskPatchThunk,
} from '../../store/adminSlice';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  Button,
  Card,
  Input,
  Pagination,
  Select,
  Table,
  Tag,
  type TableColumn,
} from '../ui';

export function AzureTaskBoardPanel() {
  const dispatch = useAppDispatch();
  const sprints = useAppSelector(selectSprints);
  const filteredTasks = useAppSelector(selectFilteredTasks);
  const paginatedTasks = useAppSelector(selectPaginatedTasks);
  const viewMode = useAppSelector(selectBoardViewMode);
  const cadenceFilter = useAppSelector(selectTaskCadenceFilter);
  const sprintFilter = useAppSelector(selectTaskSprintFilter);
  const statusFilter = useAppSelector(selectTaskStatusFilter);
  const priorityFilter = useAppSelector(selectTaskPriorityFilter);
  const searchQuery = useAppSelector(selectTaskSearchQuery);
  const page = useAppSelector(selectTaskPage);
  const pageSize = useAppSelector(selectTaskPageSize);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<WorkItemType>('Task');
  const [cadence, setCadence] = useState<WorkItemCadence>('Daily');
  const [priority, setPriority] = useState<WorkItemPriority>('P2');
  const [points, setPoints] = useState('2');
  const [sprintId, setSprintId] = useState(sprints[0]?.id ?? 'backlog');
  const [topicTag, setTopicTag] = useState('');
  const [dueDate, setDueDate] = useState('2026-11-30');
  const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] =
    useState<WorkItemStatus | null>(null);

  const handleCreateTask = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const codeNum = Math.floor(110 + (Date.now() % 880));
    await dispatch(
      createTaskThunk({
        code: `RR-${codeNum}`,
        title: title.trim(),
        description:
          description.trim() || 'Tracked via Azure-style task board.',
        type,
        status: 'To Do',
        cadence,
        priority,
        points: Math.max(1, Number(points) || 1),
        sprintId,
        topicTag: topicTag.trim() || 'General',
        dueDate,
        createdAt: Date.now(),
      }),
    );
    setTitle('');
    setDescription('');
    setTopicTag('');
  };

  const sprintNameById = (id: string): string =>
    id === 'backlog'
      ? 'Backlog'
      : sprints.find((s) => s.id === id)?.name ?? 'Sprint';

  const taskColumns: TableColumn<WorkItem>[] = [
    {
      key: 'code',
      header: 'ID',
      width: '88px',
      render: (task) => <strong>{task.code}</strong>,
    },
    {
      key: 'title',
      header: 'Work Item',
      render: (task) => (
        <div>
          <strong>{task.title}</strong>
          <div className="ui-hint">{task.description}</div>
        </div>
      ),
    },
    {
      key: 'meta',
      header: 'Cadence / Priority',
      width: '165px',
      render: (task) => (
        <div className="card-tags">
          <Tag>{task.cadence}</Tag>
          <Tag>{task.priority}</Tag>
          <Tag>{task.type}</Tag>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'State',
      width: '150px',
      render: (task) => (
        <Select
          aria-label={`Change state for ${task.code}`}
          value={task.status}
          onChange={(e) =>
            void dispatch(
              updateTaskPatchThunk({
                id: task.id,
                patch: { status: e.target.value as WorkItemStatus },
              }),
            )
          }
          options={WORK_ITEM_STATUSES.map((s) => ({ label: s, value: s }))}
        />
      ),
    },
    {
      key: 'dueDate',
      header: 'Due / Pts',
      width: '125px',
      render: (task) => (
        <div>
          <div>{task.dueDate}</div>
          <div className="ui-hint">{task.points} pts</div>
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Delete',
      align: 'right',
      width: '90px',
      render: (task) => (
        <Button
          size="sm"
          onClick={() => void dispatch(removeTaskThunk(task.id))}
        >
          Remove
        </Button>
      ),
    },
  ];

  return (
    <div className="portal-stack">
      <Card>
        <h3>Add Azure Work Item (Daily / Weekly)</h3>
        <form className="contact-form" onSubmit={handleCreateTask}>
          <div className="board-create-grid">
            <Input
              label="Work Item Title"
              placeholder="e.g. Implement Redis cache invalidation"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <Select
              label="Type"
              value={type}
              onChange={(e) => setType(e.target.value as WorkItemType)}
              options={WORK_ITEM_TYPES.map((t) => ({ label: t, value: t }))}
            />
            <Select
              label="Cadence"
              value={cadence}
              onChange={(e) => setCadence(e.target.value as WorkItemCadence)}
              options={[
                { label: 'Daily', value: 'Daily' },
                { label: 'Weekly', value: 'Weekly' },
              ]}
            />
            <Select
              label="Priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as WorkItemPriority)}
              options={WORK_ITEM_PRIORITIES.map((p) => ({ label: p, value: p }))}
            />
          </div>

          <div className="board-create-grid">
            <Select
              label="Sprint"
              value={sprintId}
              onChange={(e) => setSprintId(e.target.value)}
              options={[
                { label: 'Backlog', value: 'backlog' },
                ...sprints.map((s) => ({ label: s.name, value: s.id })),
              ]}
            />
            <Input
              label="Story Points"
              type="number"
              min={1}
              max={21}
              value={points}
              onChange={(e) => setPoints(e.target.value)}
            />
            <Input
              label="Topic Tag"
              placeholder="e.g. .NET 10, SQL, DSA"
              value={topicTag}
              onChange={(e) => setTopicTag(e.target.value)}
            />
            <Input
              label="Due Date"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>

          <Input
            label="Description"
            placeholder="Acceptance criteria or technical notes"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <div className="actions">
            <Button type="submit" size="sm" variant="primary">
              Create Work Item +
            </Button>
          </div>
        </form>
      </Card>

      <Card>
        <div className="board-toolbar">
          <div className="filters">
            {(['All', 'Daily', 'Weekly'] as const).map((cad) => (
              <Button
                key={cad}
                size="sm"
                variant="filter"
                active={cadenceFilter === cad}
                onClick={() => dispatch(setTaskCadenceFilter(cad))}
              >
                {cad === 'All' ? 'All Cadences' : `${cad} Tasks`}
              </Button>
            ))}
          </div>

          <div className="view-switch">
            <Button
              size="sm"
              active={viewMode === 'board'}
              onClick={() => dispatch(setBoardViewMode('board'))}
            >
              Kanban Board
            </Button>
            <Button
              size="sm"
              active={viewMode === 'table'}
              onClick={() => dispatch(setBoardViewMode('table'))}
            >
              Table View
            </Button>
          </div>
        </div>

        <div className="board-filters-grid">
          <Input
            label="Search"
            placeholder="Search ID, title, topic..."
            value={searchQuery}
            onChange={(e) => dispatch(setTaskSearchQuery(e.target.value))}
          />
          <Select
            label="Sprint"
            value={sprintFilter}
            onChange={(e) => dispatch(setTaskSprintFilter(e.target.value))}
            options={[
              { label: 'All Sprints', value: 'All' },
              { label: 'Backlog', value: 'backlog' },
              ...sprints.map((s) => ({ label: s.name, value: s.id })),
            ]}
          />
          <Select
            label="State"
            value={statusFilter}
            onChange={(e) =>
              dispatch(
                setTaskStatusFilter(e.target.value as 'All' | WorkItemStatus),
              )
            }
            options={[
              { label: 'All States', value: 'All' },
              ...WORK_ITEM_STATUSES.map((s) => ({ label: s, value: s })),
            ]}
          />
          <Select
            label="Priority"
            value={priorityFilter}
            onChange={(e) =>
              dispatch(
                setTaskPriorityFilter(
                  e.target.value as 'All' | WorkItemPriority,
                ),
              )
            }
            options={[
              { label: 'All Priorities', value: 'All' },
              ...WORK_ITEM_PRIORITIES.map((p) => ({ label: p, value: p })),
            ]}
          />
        </div>

        {viewMode === 'board' ? (
          <div className="kanban-grid">
            {WORK_ITEM_STATUSES.map((columnStatus) => {
              const colTasks = paginatedTasks.filter(
                (task) => task.status === columnStatus,
              );

              return (
                <div
                  className={
                    dragOverColumn === columnStatus
                      ? 'kanban-col is-drop-target'
                      : 'kanban-col'
                  }
                  key={columnStatus}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.dataTransfer.dropEffect = 'move';
                    if (dragOverColumn !== columnStatus) {
                      setDragOverColumn(columnStatus);
                    }
                  }}
                  onDragLeave={(e) => {
                    if (
                      !e.currentTarget.contains(e.relatedTarget as Node | null)
                    ) {
                      setDragOverColumn((current) =>
                        current === columnStatus ? null : current,
                      );
                    }
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    const droppedId =
                      e.dataTransfer.getData('text/plain') || draggingTaskId;
                    setDragOverColumn(null);
                    setDraggingTaskId(null);
                    if (!droppedId) return;

                    const movedTask = paginatedTasks.find(
                      (item) => item.id === droppedId,
                    );
                    if (movedTask && movedTask.status !== columnStatus) {
                      void dispatch(
                        updateTaskPatchThunk({
                          id: droppedId,
                          patch: { status: columnStatus },
                        }),
                      );
                    }
                  }}
                >
                  <div className="kanban-col-head">
                    <strong>{columnStatus}</strong>
                    <Tag>{colTasks.length}</Tag>
                  </div>

                  {colTasks.length === 0 ? (
                    <div className="kanban-empty">
                      {draggingTaskId ? 'Drop task here' : 'No items on this page'}
                    </div>
                  ) : (
                    colTasks.map((task) => (
                      <div
                        className={
                          draggingTaskId === task.id
                            ? 'kanban-card is-dragging'
                            : 'kanban-card'
                        }
                        key={task.id}
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData('text/plain', task.id);
                          e.dataTransfer.effectAllowed = 'move';
                          setDraggingTaskId(task.id);
                        }}
                        onDragEnd={() => {
                          setDraggingTaskId(null);
                          setDragOverColumn(null);
                        }}
                      >
                        <div className="kanban-card-top">
                          <span className="kanban-code">
                            <span className="kanban-grip" aria-hidden="true">
                              ⋮⋮
                            </span>{' '}
                            {task.code}
                          </span>
                          <span className="kanban-badges">
                            <Tag>{task.cadence}</Tag>
                            <Tag>{task.priority}</Tag>
                          </span>
                        </div>
                        <h4>{task.title}</h4>
                        <p>{task.description}</p>
                        <div className="kanban-meta">
                          <span>{task.type}</span>
                          <span>{task.points} pts</span>
                          <span>{task.dueDate}</span>
                        </div>
                        <div className="ui-hint">
                          {sprintNameById(task.sprintId)} · {task.topicTag}
                        </div>
                        <div className="kanban-card-actions">
                          <Select
                            aria-label={`Move ${task.code}`}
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
                            options={WORK_ITEM_STATUSES.map((s) => ({
                              label: s,
                              value: s,
                            }))}
                          />
                          <Button
                            size="sm"
                            onClick={() =>
                              void dispatch(removeTaskThunk(task.id))
                            }
                          >
                            Delete
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <Table
            compact
            columns={taskColumns}
            data={paginatedTasks}
            rowKey={(task) => task.id}
            emptyMessage="No work items match your active filters."
          />
        )}

        <Pagination
          currentPage={page}
          totalItems={filteredTasks.length}
          pageSize={pageSize}
          pageSizeOptions={[4, 6, 10, 15]}
          onPageChange={(next) => dispatch(setTaskPage(next))}
          onPageSizeChange={(size) => dispatch(setTaskPageSize(size))}
        />
      </Card>
    </div>
  );
}
