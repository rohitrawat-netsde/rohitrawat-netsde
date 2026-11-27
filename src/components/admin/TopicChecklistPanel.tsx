import { useState, type FormEvent } from 'react';
import {
  TOPIC_CATEGORIES,
  type TopicCategory,
  type TopicConfidence,
  type TrackedTopic,
} from '../../data/adminPortal';
import {
  createTopicThunk,
  nextConfidence,
  removeTopicThunk,
  selectFilteredTopics,
  selectPaginatedTopics,
  selectTopicCategoryFilter,
  selectTopicPage,
  selectTopicPageSize,
  selectTopics,
  selectTopicSearchQuery,
  selectTopicStatusFilter,
  setTopicCategoryFilter,
  setTopicPage,
  setTopicPageSize,
  setTopicSearchQuery,
  setTopicStatusFilter,
  updateTopicPatchThunk,
} from '../../store/adminSlice';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { Button, Card, Input, Pagination, Select, Tag, TagList } from '../ui';

export function TopicChecklistPanel() {
  const dispatch = useAppDispatch();
  const allTopics = useAppSelector(selectTopics);
  const filteredTopics = useAppSelector(selectFilteredTopics);
  const paginatedTopics = useAppSelector(selectPaginatedTopics);
  const statusFilter = useAppSelector(selectTopicStatusFilter);
  const categoryFilter = useAppSelector(selectTopicCategoryFilter);
  const searchQuery = useAppSelector(selectTopicSearchQuery);
  const page = useAppSelector(selectTopicPage);
  const pageSize = useAppSelector(selectTopicPageSize);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<TopicCategory>('.NET & Backend');
  const [subtopicsInput, setSubtopicsInput] = useState('');
  const [confidence, setConfidence] = useState<TopicConfidence>('Practicing');
  const [notes, setNotes] = useState('');

  const completedCount = allTopics.filter((t) => t.checked).length;
  const pct =
    allTopics.length > 0
      ? Math.round((completedCount / allTopics.length) * 100)
      : 0;

  const handleAddTopic = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const subtopics = subtopicsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    await dispatch(
      createTopicThunk({
        title: title.trim(),
        category,
        subtopics: subtopics.length > 0 ? subtopics : [category],
        checked: false,
        confidence,
        trackedDate: new Date().toISOString().slice(0, 10),
        notes: notes.trim() || 'Added to topic tracking checklist.',
        createdAt: Date.now(),
      }),
    );

    setTitle('');
    setSubtopicsInput('');
    setNotes('');
  };

  return (
    <div className="portal-stack">
      <Card>
        <h3>Add Tracked Topic</h3>
        <form className="contact-form" onSubmit={handleAddTopic}>
          <div className="board-create-grid">
            <Input
              label="Topic Name"
              placeholder="e.g. Distributed Caching with Redis"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <Select
              label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value as TopicCategory)}
              options={TOPIC_CATEGORIES.map((c) => ({ label: c, value: c }))}
            />
            <Select
              label="Confidence"
              value={confidence}
              onChange={(e) =>
                setConfidence(e.target.value as TopicConfidence)
              }
              options={[
                { label: 'Learning', value: 'Learning' },
                { label: 'Practicing', value: 'Practicing' },
                { label: 'Mastered', value: 'Mastered' },
              ]}
            />
            <Input
              label="Subtopics (comma-separated)"
              placeholder="Cache-Aside, TTL, Eviction"
              value={subtopicsInput}
              onChange={(e) => setSubtopicsInput(e.target.value)}
            />
          </div>

          <Input
            label="Tracking Notes"
            placeholder="Key takeaways, docs read, or practice benchmarks"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />

          <div className="actions">
            <Button type="submit" size="sm" variant="primary">
              Add Topic to Checklist +
            </Button>
          </div>
        </form>
      </Card>

      <Card>
        <div className="progress-wrap topic-progress">
          <div className="progress-labels">
            <strong>
              Tracked Topics Progress: {completedCount}/{allTopics.length}{' '}
              completed
            </strong>
            <span>{pct}%</span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${pct}%` }} />
          </div>
        </div>

        <div className="board-toolbar">
          <div className="filters">
            {(['All', 'Completed', 'Pending'] as const).map((status) => (
              <Button
                key={status}
                size="sm"
                variant="filter"
                active={statusFilter === status}
                onClick={() => dispatch(setTopicStatusFilter(status))}
              >
                {status}
              </Button>
            ))}
          </div>

          <div className="topic-filters-right">
            <Input
              aria-label="Search tracked topics"
              placeholder="Search topic, subtopic, notes..."
              value={searchQuery}
              onChange={(e) => dispatch(setTopicSearchQuery(e.target.value))}
            />
            <Select
              aria-label="Filter by topic category"
              value={categoryFilter}
              onChange={(e) =>
                dispatch(
                  setTopicCategoryFilter(
                    e.target.value as 'All' | TopicCategory,
                  ),
                )
              }
              options={[
                { label: 'All Categories', value: 'All' },
                ...TOPIC_CATEGORIES.map((c) => ({ label: c, value: c })),
              ]}
            />
          </div>
        </div>

        {paginatedTopics.length === 0 ? (
          <p className="ui-table-empty">
            No tracked topics match your current filter and search.
          </p>
        ) : (
          <div className="topic-checklist">
            {paginatedTopics.map((topic: TrackedTopic) => (
              <div
                key={topic.id}
                className={
                  topic.checked ? 'topic-row is-checked' : 'topic-row'
                }
              >
                <label className="topic-check-wrap">
                  <input
                    type="checkbox"
                    checked={topic.checked}
                    onChange={() =>
                      void dispatch(
                        updateTopicPatchThunk({
                          id: topic.id,
                          patch: {
                            checked: !topic.checked,
                            trackedDate: new Date().toISOString().slice(0, 10),
                          },
                        }),
                      )
                    }
                  />
                  <span className="topic-check-box" aria-hidden="true">
                    {topic.checked ? '✓' : ''}
                  </span>
                </label>

                <div className="topic-content">
                  <div className="topic-head-row">
                    <h4>{topic.title}</h4>
                    <div className="card-tags">
                      <Tag>{topic.category}</Tag>
                      <Tag>{topic.trackedDate}</Tag>
                    </div>
                  </div>
                  <p className="skill-summary">{topic.notes}</p>
                  <TagList tags={topic.subtopics} />
                </div>

                <div className="topic-actions">
                  <Button
                    size="sm"
                    onClick={() =>
                      void dispatch(
                        updateTopicPatchThunk({
                          id: topic.id,
                          patch: {
                            confidence: nextConfidence(topic.confidence),
                          },
                        }),
                      )
                    }
                  >
                    {topic.confidence} ↻
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => void dispatch(removeTopicThunk(topic.id))}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        <Pagination
          currentPage={page}
          totalItems={filteredTopics.length}
          pageSize={pageSize}
          pageSizeOptions={[5, 8, 12]}
          onPageChange={(next) => dispatch(setTopicPage(next))}
          onPageSizeChange={(size) => dispatch(setTopicPageSize(size))}
        />
      </Card>
    </div>
  );
}
