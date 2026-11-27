export interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  lead?: string;
}

export function SectionHeader({ eyebrow, title, lead }: SectionHeaderProps) {
  return (
    <>
      <div className="eyebrow">{eyebrow}</div>
      <h2>{title}</h2>
      {lead ? <p className="section-lead">{lead}</p> : null}
    </>
  );
}
