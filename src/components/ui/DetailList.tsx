export interface DetailListProps {
  items: string[];
  className?: string;
}

export function DetailList({ items, className }: DetailListProps) {
  return (
    <ul className={className ? `detail-list ${className}` : 'detail-list'}>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
