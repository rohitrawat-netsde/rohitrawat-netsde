import { useMemo, useState } from 'react';
import {
  BLOG_LEVELS,
  COURSE_CATALOG,
  getCourseBySlug,
  resolveBlogAssetUrl,
  type BlogLevel,
} from '../data/blogsPortal';
import { selectBlogs } from '../store/adminSlice';
import { useAppSelector } from '../store/hooks';
import { Button, Card, Input, Pagination, Tag, TagList } from './ui';

interface CourseTopicsPageProps {
  slug: string;
  onBackToPortfolio: () => void;
  onOpenCourse: (slug: string) => void;
  onOpenBlog: (blogId: string) => void;
}

export function CourseTopicsPage({
  slug,
  onBackToPortfolio,
  onOpenCourse,
  onOpenBlog,
}: CourseTopicsPageProps) {
  const allBlogs = useAppSelector(selectBlogs);
  const courseMeta = getCourseBySlug(slug);

  const [levelFilter, setLevelFilter] = useState<'All' | BlogLevel>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

  const courseTopics = useMemo(() => {
    if (!courseMeta) return [];
    const q = searchQuery.trim().toLowerCase();
    return allBlogs.filter((blog) => {
      if (blog.status !== 'Published') return false;
      if (blog.course !== courseMeta.course) return false;
      if (levelFilter !== 'All' && blog.level !== levelFilter) return false;
      if (!q) return true;
      return (
        blog.title.toLowerCase().includes(q) ||
        blog.summary.toLowerCase().includes(q) ||
        blog.hinglishContent.toLowerCase().includes(q) ||
        blog.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [allBlogs, courseMeta, levelFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(courseTopics.length / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const paginated = courseTopics.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );

  if (!courseMeta) {
    return (
      <main className="wrap blog-page-wrap">
        <Card>
          <div className="eyebrow">Course Not Found</div>
          <h2>Course page could not be located.</h2>
          <p>Choose one of the available learning tracks below.</p>
          <div className="actions">
            <Button variant="primary" onClick={onBackToPortfolio}>
              ← Back to Portfolio
            </Button>
          </div>
        </Card>
      </main>
    );
  }

  return (
    <main className="wrap blog-page-wrap">
      <div className="blog-topbar">
        <div className="blog-breadcrumbs">
          <Button size="sm" onClick={onBackToPortfolio}>
            ← Back to Portfolio
          </Button>
          <span className="ui-hint">
            Portfolio / Blogs / <strong>{courseMeta.course}</strong>
          </span>
        </div>

        <div className="blog-course-switcher">
          {COURSE_CATALOG.map((item) => (
            <Button
              key={item.slug}
              size="sm"
              variant="filter"
              active={item.slug === courseMeta.slug}
              onClick={() => {
                setLevelFilter('All');
                setSearchQuery('');
                setPage(1);
                onOpenCourse(item.slug);
              }}
            >
              {item.course}
            </Button>
          ))}
        </div>
      </div>

      <Card className="course-hero-card">
        <div className="course-hero-top">
          <div>
            <div className="eyebrow">Course Track · Hinglish &amp; Interview Prep</div>
            <h1 className="course-page-title">{courseMeta.course} Topics</h1>
            <p className="course-page-lead">{courseMeta.tagline}</p>
          </div>
          <div className="project-art course-hero-badge">{courseMeta.badge}</div>
        </div>

        <div className="projects-toolbar">
          <div className="filters">
            {(['All', ...BLOG_LEVELS] as const).map((lvl) => (
              <Button
                key={lvl}
                size="sm"
                variant="filter"
                active={levelFilter === lvl}
                onClick={() => {
                  setLevelFilter(lvl);
                  setPage(1);
                }}
              >
                {lvl}
              </Button>
            ))}
          </div>

          <Input
            containerClassName="projects-search"
            aria-label={`Search ${courseMeta.course} topics`}
            placeholder={`Search ${courseMeta.course} topics...`}
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            rightAdornment={
              searchQuery ? (
                <Button size="sm" onClick={() => setSearchQuery('')}>
                  Clear
                </Button>
              ) : null
            }
          />
        </div>
      </Card>

      {paginated.length === 0 ? (
        <Card>
          <p className="ui-table-empty">
            No published {courseMeta.course} topics match your current filter.
          </p>
        </Card>
      ) : (
        <div className="course-topics-list">
          {paginated.map((topic, index) => {
            const topicNumber = String(
              (safePage - 1) * pageSize + index + 1,
            ).padStart(2, '0');

            return (
              <Card as="article" className="course-topic-row" key={topic.id}>
                <div className="course-topic-num">{topicNumber}</div>

                <div className="course-topic-body">
                  <div className="blog-card-top">
                    <div className="card-tags">
                      <Tag>{topic.course}</Tag>
                      <Tag>{topic.level}</Tag>
                      <Tag>Theory · Hinglish · Interview</Tag>
                      {topic.diagramImage ? <Tag>Diagram + Deep Guide</Tag> : null}
                    </div>
                    <span className="ui-hint">Updated {topic.updatedAt}</span>
                  </div>

                  <h3>{topic.title}</h3>
                  <p className="blog-summary">{topic.summary}</p>
                  {topic.diagramImage ? (
                    <div className="course-topic-thumb-wrap">
                      <img
                        className="course-topic-thumb"
                        src={resolveBlogAssetUrl(topic.diagramImage)}
                        alt={topic.diagramCaption || `${topic.title} diagram`}
                        loading="lazy"
                      />
                    </div>
                  ) : null}
                  <TagList tags={topic.tags} />
                </div>

                <div className="course-topic-cta">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => onOpenBlog(topic.id)}
                  >
                    Read Lesson &amp; Interview Guide →
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Card className="course-pagination-card">
        <Pagination
          currentPage={safePage}
          totalItems={courseTopics.length}
          pageSize={pageSize}
          pageSizeOptions={[6, 10, 15, 25, 40]}
          onPageChange={setPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setPage(1);
          }}
        />
      </Card>
    </main>
  );
}
