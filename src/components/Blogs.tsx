import { useMemo } from 'react';
import { COURSE_CATALOG } from '../data/blogsPortal';
import { selectBlogs } from '../store/adminSlice';
import { useAppSelector } from '../store/hooks';
import { Button, Card, SectionHeader, Tag } from './ui';

interface BlogsProps {
  onOpenCourse: (slug: string) => void;
  onOpenBlog: (blogId: string) => void;
}

export function Blogs({ onOpenCourse, onOpenBlog }: BlogsProps) {
  const allBlogs = useAppSelector(selectBlogs);

  const publishedBlogs = useMemo(
    () => allBlogs.filter((blog) => blog.status === 'Published'),
    [allBlogs],
  );

  return (
    <section id="blogs" className="reveal">
      <SectionHeader
        eyebrow="04 / Hinglish Docs & Blogs"
        title="Course-wise topic notes."
        lead="Select a technology track to explore topic-by-topic lessons with Theory & Definition, Hinglish Explanation, Code Examples, and English Interview Answers."
      />

      <div className="grid course-cards-grid">
        {COURSE_CATALOG.map((meta) => {
          const courseTopics = publishedBlogs.filter(
            (b) => b.course === meta.course,
          );

          return (
            <Card
              as="article"
              className="course-card"
              key={meta.slug}
              onClick={() => onOpenCourse(meta.slug)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onOpenCourse(meta.slug);
                }
              }}
            >
              <div className="project-art course-art">{meta.badge}</div>

              <div className="course-card-head">
                <h3>{meta.course}</h3>
                <Tag>{courseTopics.length} Topics</Tag>
              </div>

              <p className="skill-summary">{meta.tagline}</p>

              {courseTopics.length > 0 ? (
                <ul className="course-topic-preview">
                  {courseTopics.slice(0, 3).map((topic) => (
                    <li key={topic.id}>
                      <button
                        type="button"
                        className="course-topic-link"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenBlog(topic.id);
                        }}
                      >
                        <span>→ {topic.title}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="ui-hint">Topics coming soon.</p>
              )}

              <div className="project-actions">
                <Button
                  size="sm"
                  variant="primary"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenCourse(meta.slug);
                  }}
                >
                  Open {meta.course} Topics →
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
