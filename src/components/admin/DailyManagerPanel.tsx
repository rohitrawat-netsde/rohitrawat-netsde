import { useState, type FormEvent } from 'react';
import type { DailyLogEntry } from '../../data/adminPortal';
import {
  createDailyLogThunk,
  removeDailyLogThunk,
  selectDailyPage,
  selectDailyPageSize,
  selectDailySearchQuery,
  selectFilteredDailyLogs,
  selectPaginatedDailyLogs,
  setDailyPage,
  setDailyPageSize,
  setDailySearchQuery,
  updateDailyLogPatchThunk,
} from '../../store/adminSlice';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { Button, Card, Input, Pagination, Tag } from '../ui';

const getTodayDate = () => new Date().toISOString().slice(0, 10);

interface DailyFormState {
  date: string;
  focusArea: string;
  whatIDid: string;
  whatIDoNext: string;
  whatIRevised: string;
}

const createInitialForm = (): DailyFormState => ({
  date: getTodayDate(),
  focusArea: '',
  whatIDid: '',
  whatIDoNext: '',
  whatIRevised: '',
});

export function DailyManagerPanel() {
  const dispatch = useAppDispatch();
  const filteredLogs = useAppSelector(selectFilteredDailyLogs);
  const paginatedLogs = useAppSelector(selectPaginatedDailyLogs);
  const searchQuery = useAppSelector(selectDailySearchQuery);
  const page = useAppSelector(selectDailyPage);
  const pageSize = useAppSelector(selectDailyPageSize);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<DailyFormState>(createInitialForm);
  const [busy, setBusy] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setForm(createInitialForm());
  };

  const handleEdit = (entry: DailyLogEntry) => {
    setEditingId(entry.id);
    setForm({
      date: entry.date,
      focusArea: entry.focusArea,
      whatIDid: entry.whatIDid,
      whatIDoNext: entry.whatIDoNext,
      whatIRevised: entry.whatIRevised,
    });
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!form.whatIDid.trim() && !form.whatIDoNext.trim() && !form.whatIRevised.trim()) {
      return;
    }

    setBusy(true);
    try {
      const payload = {
        date: form.date.trim() || getTodayDate(),
        focusArea: form.focusArea.trim() || 'Daily Work & Study',
        whatIDid: form.whatIDid.trim(),
        whatIDoNext: form.whatIDoNext.trim(),
        whatIRevised: form.whatIRevised.trim(),
      };

      if (editingId) {
        await dispatch(
          updateDailyLogPatchThunk({
            id: editingId,
            patch: payload,
          })
        );
      } else {
        await dispatch(
          createDailyLogThunk({
            ...payload,
            createdAt: Date.now(),
          })
        );
      }
      resetForm();
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: string) => {
    await dispatch(removeDailyLogThunk(id));
    if (editingId === id) {
      resetForm();
    }
  };

  return (
    <div className="portal-stack">
      <Card>
        <form className="contact-form" onSubmit={handleSubmit}>
          <h3>{editingId ? 'Edit Daily Log Entry' : 'Add Daily Log Entry'}</h3>
          <div className="admin-two-col">
            <Input
              label="Date"
              type="date"
              value={form.date}
              onChange={(e) => setForm((prev) => ({ ...prev, date: e.target.value }))}
              required
            />
            <Input
              label="Focus Area"
              placeholder="e.g., C# DSA + Portfolio Admin"
              value={form.focusArea}
              onChange={(e) => setForm((prev) => ({ ...prev, focusArea: e.target.value }))}
            />
          </div>

          <div className="ui-field">
            <label className="ui-label" htmlFor="daily-what-i-did">
              What I Did
            </label>
            <textarea
              id="daily-what-i-did"
              className="ui-textarea"
              rows={3}
              placeholder="Describe the tasks, code, or problems you completed today..."
              value={form.whatIDid}
              onChange={(e) => setForm((prev) => ({ ...prev, whatIDid: e.target.value }))}
            />
          </div>

          <div className="admin-two-col">
            <div className="ui-field">
              <label className="ui-label" htmlFor="daily-what-i-do-next">
                What I Do Next
              </label>
              <textarea
                id="daily-what-i-do-next"
                className="ui-textarea"
                rows={3}
                placeholder="Write the next tasks or topics planned for tomorrow..."
                value={form.whatIDoNext}
                onChange={(e) => setForm((prev) => ({ ...prev, whatIDoNext: e.target.value }))}
              />
            </div>

            <div className="ui-field">
              <label className="ui-label" htmlFor="daily-what-i-revised">
                What I Revised
              </label>
              <textarea
                id="daily-what-i-revised"
                className="ui-textarea"
                rows={3}
                placeholder="Note concepts, interview questions, or formulas revised..."
                value={form.whatIRevised}
                onChange={(e) => setForm((prev) => ({ ...prev, whatIRevised: e.target.value }))}
              />
            </div>
          </div>

          <div className="actions">
            <Button type="submit" variant="primary" disabled={busy}>
              {busy ? 'Saving...' : editingId ? 'Save Daily Log' : 'Add Daily Log'}
            </Button>
            {editingId ? (
              <Button type="button" onClick={resetForm}>
                Cancel Edit
              </Button>
            ) : null}
          </div>
        </form>
      </Card>

      <Card>
        <div className="projects-toolbar">
          <div>
            <h3>Daily Task & Revision Log ({filteredLogs.length})</h3>
            <p className="muted">Private admin-only log for daily progress, next steps, and revision notes.</p>
          </div>
          <div className="projects-search">
            <Input
              aria-label="Search daily logs"
              placeholder="Search date, focus, did, next, revised..."
              value={searchQuery}
              onChange={(e) => dispatch(setDailySearchQuery(e.target.value))}
            />
          </div>
        </div>

        {paginatedLogs.length === 0 ? (
          <p className="muted">No daily logs match your search yet.</p>
        ) : (
          <div className="daily-log-list">
            {paginatedLogs.map((entry) => (
              <div key={entry.id} className="daily-log-card">
                <div className="daily-log-head">
                  <div className="card-tags">
                    <Tag>{entry.date}</Tag>
                    <Tag>{entry.focusArea}</Tag>
                  </div>
                  <div className="actions">
                    <Button type="button" size="sm" onClick={() => handleEdit(entry)}>
                      Edit
                    </Button>
                    <Button type="button" size="sm" onClick={() => handleDelete(entry.id)}>
                      Delete
                    </Button>
                  </div>
                </div>

                <div className="daily-log-blocks">
                  <div className="daily-log-box">
                    <strong>What I Did</strong>
                    <p>{entry.whatIDid || '—'}</p>
                  </div>
                  <div className="daily-log-box">
                    <strong>What I Do Next</strong>
                    <p>{entry.whatIDoNext || '—'}</p>
                  </div>
                  <div className="daily-log-box">
                    <strong>What I Revised</strong>
                    <p>{entry.whatIRevised || '—'}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <Pagination
          currentPage={page}
          totalItems={filteredLogs.length}
          pageSize={pageSize}
          onPageChange={(nextPage) => dispatch(setDailyPage(nextPage))}
          onPageSizeChange={(nextSize) => dispatch(setDailyPageSize(nextSize))}
        />
      </Card>
    </div>
  );
}
