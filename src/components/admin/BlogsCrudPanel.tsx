import { useRef, useState, type FormEvent } from 'react';
import {
  BLOG_COURSES,
  BLOG_LEVELS,
  DEFAULT_BLOGS,
  resolveBlogAssetUrl,
  type BlogCourse,
  type BlogLevel,
  type BlogPost,
  type BlogStatus,
} from '../../data/blogsPortal';
import { isRealtimeDbConfigured } from '../../lib/firebase';
import { syncStarterBlogsToRtdb } from '../../services/realtimeDb';
import {
  createBlogThunk,
  removeBlogThunk,
  selectBlogCourseFilter,
  selectBlogPage,
  selectBlogPageSize,
  selectBlogs,
  selectBlogSearchQuery,
  selectBlogStatusFilter,
  selectFilteredBlogs,
  selectPaginatedBlogs,
  setBlogCourseFilter,
  setBlogPage,
  setBlogPageSize,
  setBlogSearchQuery,
  setBlogStatusFilter,
  updateBlogPatchThunk,
} from '../../store/adminSlice';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { Button, Card, Input, Modal, Pagination, Select, Tag, TagList } from '../ui';

export function BlogsCrudPanel() {
  const dispatch = useAppDispatch();
  const allBlogs = useAppSelector(selectBlogs);
  const filteredBlogs = useAppSelector(selectFilteredBlogs);
  const paginatedBlogs = useAppSelector(selectPaginatedBlogs);

  const courseFilter = useAppSelector(selectBlogCourseFilter);
  const statusFilter = useAppSelector(selectBlogStatusFilter);
  const searchQuery = useAppSelector(selectBlogSearchQuery);
  const page = useAppSelector(selectBlogPage);
  const pageSize = useAppSelector(selectBlogPageSize);

  const formCardRef = useRef<HTMLDivElement | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [course, setCourse] = useState<BlogCourse>('C#');
  const [level, setLevel] = useState<BlogLevel>('Beginner');
  const [status, setStatus] = useState<BlogStatus>('Published');
  const [summary, setSummary] = useState('');
  const [theoryDefinition, setTheoryDefinition] = useState('');
  const [hinglishContent, setHinglishContent] = useState('');
  const [englishInterview, setEnglishInterview] = useState('');
  const [codeExample, setCodeExample] = useState('');
  const [diagramImage, setDiagramImage] = useState('');
  const [diagramCaption, setDiagramCaption] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [formNotice, setFormNotice] = useState<string | null>(null);
  const [activeDoc, setActiveDoc] = useState<BlogPost | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setCourse('C#');
    setLevel('Beginner');
    setStatus('Published');
    setSummary('');
    setTheoryDefinition('');
    setHinglishContent('');
    setEnglishInterview('');
    setCodeExample('');
    setDiagramImage('');
    setDiagramCaption('');
    setTagsInput('');
  };

  const handleEditStart = (blog: BlogPost) => {
    setEditingId(blog.id);
    setTitle(blog.title);
    setCourse(blog.course);
    setLevel(blog.level);
    setStatus(blog.status);
    setSummary(blog.summary);
    setTheoryDefinition(blog.theoryDefinition ?? '');
    setHinglishContent(blog.hinglishContent);
    setEnglishInterview(blog.englishInterview ?? '');
    setCodeExample(blog.codeExample);
    setDiagramImage(blog.diagramImage ?? '');
    setDiagramCaption(blog.diagramCaption ?? '');
    setTagsInput(blog.tags.join(', '));
    setFormNotice(`Editing "${blog.title}"`);
    formCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !hinglishContent.trim()) {
      setFormNotice('Blog title and Hinglish doc explanation are required.');
      return;
    }

    const parsedTags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const today = new Date().toISOString().slice(0, 10);

    const payload = {
      title: title.trim(),
      course,
      level,
      status,
      summary:
        summary.trim() || `${hinglishContent.trim().slice(0, 120)}...`,
      theoryDefinition:
        theoryDefinition.trim() || summary.trim() || hinglishContent.trim(),
      hinglishContent: hinglishContent.trim(),
      englishInterview:
        englishInterview.trim() ||
        theoryDefinition.trim() ||
        summary.trim() ||
        hinglishContent.trim(),
      codeExample: codeExample.trim() || '// Add code snippet here',
      diagramImage: diagramImage.trim(),
      diagramCaption: diagramCaption.trim(),
      tags: parsedTags.length > 0 ? parsedTags : [course, 'Hinglish Docs'],
      updatedAt: today,
    };

    if (editingId) {
      await dispatch(
        updateBlogPatchThunk({
          id: editingId,
          patch: payload,
        }),
      );
      setFormNotice(`Updated blog "${payload.title}".`);
    } else {
      await dispatch(
        createBlogThunk({
          ...payload,
          createdAt: Date.now(),
        }),
      );
      setFormNotice(`Published new ${course} blog "${payload.title}".`);
    }

    resetForm();
  };

  const countByCourse = (target: 'All' | BlogCourse): number =>
    target === 'All'
      ? allBlogs.length
      : allBlogs.filter((b) => b.course === target).length;

  return (
    <div className="portal-stack">
      <Card>
        <div className="blog-filter-header">
          <div>
            <h3>Course-Wise Hinglish Docs &amp; Interview Guides</h3>
            <p className="skill-summary">
              Filter by course first (C#, SQL, .NET Core, JavaScript, React JS,
              Angular, Node.js, Express.js, Python, FastAPI, Django, Java,
              Spring Core, Spring Boot, Azure, AWS, DSA), then search across
              Theory, Hinglish explanation, English interview answers, and code
              examples.
            </p>
          </div>
          <div className="actions">
            <Tag>{filteredBlogs.length} matching docs</Tag>
            {isRealtimeDbConfigured ? (
              <Button
                size="sm"
                onClick={() => {
                  void syncStarterBlogsToRtdb(DEFAULT_BLOGS).then(() => {
                    setFormNotice(
                      `Synced all ${DEFAULT_BLOGS.length} course & DSA lessons to Firebase RTDB.`,
                    );
                  });
                }}
              >
                Sync Starter Course Docs to RTDB
              </Button>
            ) : null}
          </div>
        </div>

        <div
          className="blog-course-bar"
          role="group"
          aria-label="Filter blogs by course"
        >
          {(['All', ...BLOG_COURSES] as const).map((item) => (
            <Button
              key={item}
              size="sm"
              variant="filter"
              active={courseFilter === item}
              onClick={() => dispatch(setBlogCourseFilter(item))}
            >
              {item} ({countByCourse(item)})
            </Button>
          ))}
        </div>

        <div className="blog-search-row">
          <Input
            label="Search Blogs & Code"
            placeholder="Search by title, LINQ, JOIN, hooks, Hinglish topic..."
            value={searchQuery}
            onChange={(e) => dispatch(setBlogSearchQuery(e.target.value))}
            rightAdornment={
              searchQuery ? (
                <Button
                  size="sm"
                  onClick={() => dispatch(setBlogSearchQuery(''))}
                >
                  Clear
                </Button>
              ) : null
            }
          />
          <Select
            label="Publish Status"
            value={statusFilter}
            onChange={(e) =>
              dispatch(
                setBlogStatusFilter(e.target.value as 'All' | BlogStatus),
              )
            }
            options={[
              { label: 'All Statuses', value: 'All' },
              { label: 'Published', value: 'Published' },
              { label: 'Draft', value: 'Draft' },
            ]}
          />
        </div>

        {paginatedBlogs.length === 0 ? (
          <p className="ui-table-empty">
            No blogs match your selected course and search query.
          </p>
        ) : (
          <div className="blog-grid">
            {paginatedBlogs.map((blog) => (
              <article className="blog-card" key={blog.id}>
                <div className="blog-card-top">
                  <div className="card-tags">
                    <Tag>{blog.course}</Tag>
                    <Tag>{blog.level}</Tag>
                    <Tag>{blog.status}</Tag>
                  </div>
                  <span className="ui-hint">{blog.updatedAt}</span>
                </div>

                <h4>{blog.title}</h4>
                <p className="blog-summary">{blog.summary}</p>

                {blog.diagramImage ? (
                  <div className="blog-card-thumb-wrap">
                    <img
                      className="blog-card-thumb"
                      src={resolveBlogAssetUrl(blog.diagramImage)}
                      alt={blog.diagramCaption || `${blog.title} diagram`}
                      loading="lazy"
                    />
                  </div>
                ) : null}

                <div className="blog-hinglish-box">
                  <span className="blog-box-label">Hinglish Explanation</span>
                  <p>{blog.hinglishContent}</p>
                </div>

                <div className="blog-code-wrap">
                  <span className="blog-box-label">Code Example</span>
                  <pre className="blog-code-block">
                    <code>{blog.codeExample}</code>
                  </pre>
                </div>

                <TagList tags={blog.tags} />

                <div className="blog-card-actions">
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => setActiveDoc(blog)}
                  >
                    Read Full Doc ↗
                  </Button>
                  <Button size="sm" onClick={() => handleEditStart(blog)}>
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    onClick={() =>
                      void dispatch(
                        updateBlogPatchThunk({
                          id: blog.id,
                          patch: {
                            status:
                              blog.status === 'Published' ? 'Draft' : 'Published',
                          },
                        }),
                      )
                    }
                  >
                    {blog.status === 'Published' ? 'Move to Draft' : 'Publish'}
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => void dispatch(removeBlogThunk(blog.id))}
                  >
                    Delete
                  </Button>
                </div>
              </article>
            ))}
          </div>
        )}

        <Pagination
          currentPage={page}
          totalItems={filteredBlogs.length}
          pageSize={pageSize}
          pageSizeOptions={[2, 4, 6, 10]}
          onPageChange={(next) => dispatch(setBlogPage(next))}
          onPageSizeChange={(size) => dispatch(setBlogPageSize(size))}
        />
      </Card>

      <div ref={formCardRef}>
        <Card>
          <h3>
            {editingId ? 'Edit Blog & Hinglish Doc' : 'Create New Blog / Doc'}
          </h3>
          {formNotice ? <p className="modal-note">{formNotice}</p> : null}

          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="board-create-grid">
              <Input
                label="Blog Title"
                placeholder="e.g. C# Span<T> & Memory Optimization Hinglish"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <Select
                label="Course"
                value={course}
                onChange={(e) => setCourse(e.target.value as BlogCourse)}
                options={BLOG_COURSES.map((c) => ({ label: c, value: c }))}
              />
              <Select
                label="Difficulty Level"
                value={level}
                onChange={(e) => setLevel(e.target.value as BlogLevel)}
                options={BLOG_LEVELS.map((l) => ({ label: l, value: l }))}
              />
              <Select
                label="Status"
                value={status}
                onChange={(e) => setStatus(e.target.value as BlogStatus)}
                options={[
                  { label: 'Published', value: 'Published' },
                  { label: 'Draft', value: 'Draft' },
                ]}
              />
            </div>

            <div className="admin-two-col">
              <Input
                label="Short Summary"
                placeholder="One-line takeaway for quick revision"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
              />
              <Input
                label="Tags (comma-separated)"
                placeholder="e.g. LINQ, Performance, Interview"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
              />
            </div>

            <div className="admin-two-col">
              <Input
                label="Diagram Image Path (from /images)"
                placeholder="e.g. images/dotnet-middleware-pipeline.png"
                value={diagramImage}
                onChange={(e) => setDiagramImage(e.target.value)}
              />
              <Input
                label="Diagram Caption (optional)"
                placeholder="Short description shown under the diagram"
                value={diagramCaption}
                onChange={(e) => setDiagramCaption(e.target.value)}
              />
            </div>

            <div className="ui-field">
              <label className="ui-label" htmlFor="blog-theory-input">
                Theory &amp; Formal Definition
              </label>
              <textarea
                id="blog-theory-input"
                className="ui-textarea"
                rows={3}
                placeholder="Formal technical definition and core architectural theory..."
                value={theoryDefinition}
                onChange={(e) => setTheoryDefinition(e.target.value)}
              />
            </div>

            <div className="ui-field">
              <label className="ui-label" htmlFor="blog-hinglish-input">
                Hinglish Doc Explanation
              </label>
              <textarea
                id="blog-hinglish-input"
                className="ui-textarea"
                rows={4}
                placeholder="Concept ko simple Hinglish me explain karein (kyun use karte hain, real project me kahan lagta hai, best practices)..."
                value={hinglishContent}
                onChange={(e) => setHinglishContent(e.target.value)}
              />
            </div>

            <div className="ui-field">
              <label className="ui-label" htmlFor="blog-interview-input">
                English Interview Explanation
              </label>
              <textarea
                id="blog-interview-input"
                className="ui-textarea"
                rows={3}
                placeholder="Concise, structured English answer ready to speak in technical interviews..."
                value={englishInterview}
                onChange={(e) => setEnglishInterview(e.target.value)}
              />
            </div>

            <div className="ui-field">
              <label className="ui-label" htmlFor="blog-code-input">
                Code Example
              </label>
              <textarea
                id="blog-code-input"
                className="ui-textarea ui-code-input"
                rows={6}
                placeholder="// Paste clean C#, SQL, JavaScript, or React TypeScript example..."
                value={codeExample}
                onChange={(e) => setCodeExample(e.target.value)}
              />
            </div>

            <div className="actions">
              <Button type="submit" size="sm" variant="primary">
                {editingId ? 'Update Blog ✓' : 'Create Blog +'}
              </Button>
              {editingId ? (
                <Button size="sm" onClick={resetForm}>
                  Cancel Edit
                </Button>
              ) : null}
            </div>
          </form>
        </Card>
      </div>

      <Modal
        id="blogReaderModal"
        open={Boolean(activeDoc)}
        onClose={() => setActiveDoc(null)}
        eyebrow={
          activeDoc
            ? `${activeDoc.course} · ${activeDoc.level} · ${activeDoc.updatedAt}`
            : undefined
        }
        title={activeDoc?.title ?? ''}
        description={activeDoc?.summary ?? ''}
      >
        {activeDoc ? (
          <>
            {activeDoc.theoryDefinition ? (
              <div className="modal-section">
                <h3>Theory &amp; Definition</h3>
                <p className="blog-modal-text">{activeDoc.theoryDefinition}</p>
              </div>
            ) : null}

            <div className="modal-section">
              <h3>Hinglish Explanation</h3>
              <p className="blog-modal-text">{activeDoc.hinglishContent}</p>
            </div>

            {activeDoc.diagramImage ? (
              <div className="modal-section">
                <h3>Concept Diagram</h3>
                <figure className="lesson-diagram-frame">
                  <img
                    className="lesson-diagram-img"
                    src={resolveBlogAssetUrl(activeDoc.diagramImage)}
                    alt={activeDoc.diagramCaption || `${activeDoc.title} diagram`}
                    loading="lazy"
                  />
                  {activeDoc.diagramCaption ? (
                    <figcaption className="lesson-diagram-caption">
                      {activeDoc.diagramCaption}
                    </figcaption>
                  ) : null}
                </figure>
              </div>
            ) : null}

            {activeDoc.approaches && activeDoc.approaches.length > 0 ? (
              activeDoc.approaches.map((approach) => (
                <div className="modal-section" key={approach.name}>
                  <h3>
                    {approach.name} ({approach.complexity})
                  </h3>
                  <p className="blog-modal-text">{approach.explanation}</p>
                  <pre className="blog-code-block blog-code-full">
                    <code>{approach.code}</code>
                  </pre>
                </div>
              ))
            ) : (
              <div className="modal-section">
                <h3>Code Example</h3>
                <pre className="blog-code-block blog-code-full">
                  <code>{activeDoc.codeExample}</code>
                </pre>
              </div>
            )}

            {activeDoc.englishInterview ? (
              <div className="modal-section">
                <h3>English Interview Explanation</h3>
                <p className="blog-modal-text">{activeDoc.englishInterview}</p>
              </div>
            ) : null}

            <div className="modal-section">
              <h3>Tags</h3>
              <TagList tags={activeDoc.tags} />
            </div>
          </>
        ) : null}
      </Modal>
    </div>
  );
}
