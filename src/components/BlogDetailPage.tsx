import { useMemo, useState } from 'react';
import { getCourseSlug, resolveBlogAssetUrl } from '../data/blogsPortal';
import { selectBlogs } from '../store/adminSlice';
import { useAppSelector } from '../store/hooks';
import { Button, Card, Tag, TagList } from './ui';

interface BlogDetailPageProps {
  blogId: string;
  onBackToPortfolio: () => void;
  onOpenCourse: (slug: string) => void;
  onOpenBlog: (blogId: string) => void;
}

export function BlogDetailPage({
  blogId,
  onBackToPortfolio,
  onOpenCourse,
  onOpenBlog,
}: BlogDetailPageProps) {
  const allBlogs = useAppSelector(selectBlogs);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const blog = useMemo(
    () => allBlogs.find((item) => item.id === blogId) ?? null,
    [allBlogs, blogId],
  );

  const siblingTopics = useMemo(() => {
    if (!blog) return [];
    return allBlogs.filter(
      (item) => item.status === 'Published' && item.course === blog.course,
    );
  }, [allBlogs, blog]);

  if (!blog) {
    return (
      <main className="wrap blog-page-wrap">
        <Card>
          <div className="eyebrow">Topic Not Found</div>
          <h2>This lesson could not be found.</h2>
          <p>It may have been moved or removed in the Admin Portal.</p>
          <div className="actions">
            <Button variant="primary" onClick={onBackToPortfolio}>
              ← Back to Portfolio
            </Button>
          </div>
        </Card>
      </main>
    );
  }

  const courseSlug = getCourseSlug(blog.course);
  const diagramSrc = resolveBlogAssetUrl(blog.diagramImage);
  const currentIndex = siblingTopics.findIndex((t) => t.id === blog.id);
  const prevTopic = currentIndex > 0 ? siblingTopics[currentIndex - 1] : null;
  const nextTopic =
    currentIndex >= 0 && currentIndex < siblingTopics.length - 1
      ? siblingTopics[currentIndex + 1]
      : null;

  const handleCopy = async (key: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
      }, 1800);
    } catch {
      setCopiedKey(null);
    }
  };

  return (
    <main className="wrap blog-page-wrap">
      <div className="blog-topbar">
        <div className="blog-breadcrumbs">
          <Button size="sm" onClick={() => onOpenCourse(courseSlug)}>
            ← All {blog.course} Topics
          </Button>
          <Button size="sm" onClick={onBackToPortfolio}>
            Portfolio Home
          </Button>
        </div>
        <span className="ui-hint">
          {blog.course} / {blog.level} · Updated {blog.updatedAt}
        </span>
      </div>

      <Card className="lesson-hero-card">
        <div className="card-tags">
          <Tag>{blog.course}</Tag>
          <Tag>{blog.level}</Tag>
          <Tag>{blog.status}</Tag>
          {diagramSrc ? <Tag>Diagram + Deep Guide</Tag> : null}
          {blog.approaches && blog.approaches.length > 0 ? (
            <Tag>3 Approaches: Brute · Intermediate · Optimal</Tag>
          ) : null}
        </div>
        <h1 className="lesson-title">{blog.title}</h1>
        <p className="lesson-summary">{blog.summary}</p>
        <TagList tags={blog.tags} />
      </Card>

      <div className="lesson-sections">
        <Card className="lesson-section-card">
          <div className="eyebrow">01 / Theory &amp; Definition</div>
          <h2>Core Concept &amp; Definition</h2>
          <p className="lesson-body-text">
            {blog.theoryDefinition || blog.summary}
          </p>
        </Card>

        <Card className="lesson-section-card lesson-hinglish-card">
          <div className="eyebrow">02 / Hinglish Explanation</div>
          <h2>Asaan Hinglish Samajh</h2>
          <p className="lesson-body-text">{blog.hinglishContent}</p>
        </Card>

        {diagramSrc ? (
          <Card className="lesson-section-card lesson-diagram-card">
            <div className="eyebrow">Visual Concept Diagram</div>
            <h2>Concept Flow &amp; Architecture</h2>
            <figure className="lesson-diagram-frame">
              <img
                className="lesson-diagram-img"
                src={diagramSrc}
                alt={blog.diagramCaption || `${blog.title} diagram`}
                loading="lazy"
              />
              {blog.diagramCaption ? (
                <figcaption className="lesson-diagram-caption">
                  {blog.diagramCaption}
                </figcaption>
              ) : null}
            </figure>
          </Card>
        ) : null}

        {blog.approaches && blog.approaches.length > 0 ? (
          <div className="approaches-stack">
            <div className="approaches-header">
              <div className="eyebrow">
                03 / Step-by-Step Approaches (Brute Force → Intermediate →
                Optimal)
              </div>
              <h2>All 3 Logic Implementations</h2>
            </div>

            {blog.approaches.map((approach, idx) => {
              const copyId = `approach-${idx}`;
              const cardModifier =
                approach.name === 'Brute Force'
                  ? 'approach-brute'
                  : approach.name === 'Intermediate'
                    ? 'approach-mid'
                    : 'approach-optimal';

              return (
                <Card
                  key={approach.name}
                  className={`lesson-section-card approach-card ${cardModifier}`}
                >
                  <div className="lesson-code-head">
                    <div>
                      <div className="approach-badges">
                        <Tag>
                          {idx + 1}. {approach.name}
                        </Tag>
                        <Tag>{approach.complexity}</Tag>
                      </div>
                      <h2>{approach.name} Approach</h2>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => void handleCopy(copyId, approach.code)}
                    >
                      {copiedKey === copyId ? 'Copied ✓' : 'Copy Code'}
                    </Button>
                  </div>

                  <p className="approach-explanation">{approach.explanation}</p>

                  <pre className="blog-code-block lesson-code-block">
                    <code>{approach.code}</code>
                  </pre>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card className="lesson-section-card">
            <div className="lesson-code-head">
              <div>
                <div className="eyebrow">03 / Code Example</div>
                <h2>Practical Implementation</h2>
              </div>
              <Button
                size="sm"
                onClick={() => void handleCopy('single', blog.codeExample)}
              >
                {copiedKey === 'single' ? 'Copied ✓' : 'Copy Code'}
              </Button>
            </div>
            <pre className="blog-code-block lesson-code-block">
              <code>{blog.codeExample}</code>
            </pre>
          </Card>
        )}

        <Card className="lesson-section-card lesson-interview-card">
          <div className="eyebrow">04 / English Interview Explanation</div>
          <h2>How to Explain in an Interview</h2>
          <p className="lesson-body-text">
            {blog.englishInterview || blog.theoryDefinition || blog.summary}
          </p>
        </Card>
      </div>

      <Card className="lesson-nav-card">
        <div className="lesson-nav-row">
          <div>
            {prevTopic ? (
              <Button size="sm" onClick={() => onOpenBlog(prevTopic.id)}>
                ← Prev: {prevTopic.title}
              </Button>
            ) : (
              <Button size="sm" onClick={() => onOpenCourse(courseSlug)}>
                ← Back to {blog.course} List
              </Button>
            )}
          </div>
          <div>
            {nextTopic ? (
              <Button
                size="sm"
                variant="primary"
                onClick={() => onOpenBlog(nextTopic.id)}
              >
                Next: {nextTopic.title} →
              </Button>
            ) : (
              <Button
                size="sm"
                variant="primary"
                onClick={() => onOpenCourse(courseSlug)}
              >
                Explore All {blog.course} Topics →
              </Button>
            )}
          </div>
        </div>
      </Card>
    </main>
  );
}
