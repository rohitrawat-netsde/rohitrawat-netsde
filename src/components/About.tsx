import { useAppSelector } from '../store/hooks';
import { selectAboutContent } from '../store/portfolioSlice';
import { Card, SectionHeader, TagList } from './ui';

export function About() {
  const about = useAppSelector(selectAboutContent);

  return (
    <section id="about" className="reveal">
      <SectionHeader eyebrow="01 / About" title="Building with purpose." />
      <div className="grid">
        <Card wide>
          <h3>{about.headline}</h3>
          {about.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <div className="pillar-grid">
            {about.pillars.map((pillar) => (
              <div className="pillar" key={pillar.title}>
                <h4>{pillar.title}</h4>
                <p>{pillar.description}</p>
              </div>
            ))}
          </div>
          <TagList tags={about.tags} />
        </Card>

        <div className="about-metrics">
          {about.highlights.map((item) => (
            <Card key={item.label}>
              <div className="num">{item.value}</div>
              <div className="metric-label">{item.label}</div>
              <p className="metric-detail">{item.detail}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
