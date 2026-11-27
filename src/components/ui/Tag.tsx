import type { ReactNode } from 'react';

export interface TagProps {
  children: ReactNode;
  className?: string;
}

export interface TagListProps {
  tags: string[];
  className?: string;
}

export function Tag({ children, className }: TagProps) {
  return (
    <span className={className ? `tag ${className}` : 'tag'}>{children}</span>
  );
}

export function TagList({ tags, className }: TagListProps) {
  return (
    <div className={className ? `card-tags ${className}` : 'card-tags'}>
      {tags.map((tag) => (
        <Tag key={tag}>{tag}</Tag>
      ))}
    </div>
  );
}
