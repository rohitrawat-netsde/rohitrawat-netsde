import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  selectAiSkillsContent,
  selectResumeContent,
  selectResumeViewMode,
  setResumeViewMode,
} from '../store/portfolioSlice';
import { Button, Card, DetailList, PillLink, Tag, TagList } from './ui';

export function ResumeEmbed() {
  const dispatch = useAppDispatch();
  const resume = useAppSelector(selectResumeContent);
  const aiSkills = useAppSelector(selectAiSkillsContent);
  const viewMode = useAppSelector(selectResumeViewMode);

  return (
    <Card className="resume-card" aria-label="Embedded Resume and AI Skills">
      <div className="resume-header">
        <div>
          <div className="eyebrow">
            {viewMode === 'preview' ? 'Embedded Resume' : 'AI Skills'}
          </div>
          <h3 className="resume-name">{resume.name}</h3>
          <p className="resume-role">{resume.title}</p>
        </div>
        <Tag>{resume.experienceBadge}</Tag>
      </div>

      <div className="resume-tabs" role="tablist" aria-label="Resume and AI view">
        <Button
          size="sm"
          role="tab"
          aria-selected={viewMode === 'preview'}
          active={viewMode === 'preview'}
          onClick={() => dispatch(setResumeViewMode('preview'))}
        >
          Resume Sheet
        </Button>
        <Button
          size="sm"
          role="tab"
          aria-selected={viewMode === 'ai'}
          active={viewMode === 'ai'}
          onClick={() => dispatch(setResumeViewMode('ai'))}
        >
          AI Skills
        </Button>
      </div>

      {viewMode === 'preview' ? (
        <div className="resume-sheet">
          <p className="resume-summary">{resume.summary}</p>

          <div className="resume-sheet-grid">
            <div className="resume-block">
              <div className="resume-block-title">Experience</div>
              <div className="resume-subhead">
                <strong>{resume.experience.role}</strong> ·{' '}
                <span>{resume.experience.scope}</span>
              </div>
              <DetailList items={resume.experience.points} />
            </div>

            <div className="resume-side">
              <div className="resume-block">
                <div className="resume-block-title">Core Stack</div>
                <TagList tags={resume.coreSkills} />
              </div>

              <div className="resume-block">
                <div className="resume-block-title">Education</div>
                <p className="resume-edu">
                  <strong>{resume.education.degree}</strong>
                  <br />
                  {resume.education.institution} ({resume.education.period})
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="resume-sheet">
          <p className="resume-summary">{aiSkills.summary}</p>

          <div className="ai-skills-grid">
            {aiSkills.pillars.map((pillar) => (
              <div className="ai-skill-item" key={pillar.title}>
                <h4>{pillar.title}</h4>
                <p>{pillar.description}</p>
              </div>
            ))}
          </div>

          <div className="ai-skills-tags">
            <TagList tags={aiSkills.tags} />
          </div>
        </div>
      )}

      <div className="resume-actions">
        <PillLink
          size="sm"
          variant="primary"
          href={resume.links.pdfPath}
          download={resume.links.pdfFileName}
        >
          Download Resume ↓
        </PillLink>
        <PillLink
          size="sm"
          href={resume.links.linkedin}
          target="_blank"
          rel="noopener noreferrer"
        >
          LinkedIn Profile ↗
        </PillLink>
        <PillLink
          size="sm"
          href={resume.links.github}
          target="_blank"
          rel="noopener noreferrer"
        >
          GitHub Profile ↗
        </PillLink>
        <PillLink
          size="sm"
          href={resume.links.leetcode}
          target="_blank"
          rel="noopener noreferrer"
        >
          LeetCode ↗
        </PillLink>
      </div>
    </Card>
  );
}
