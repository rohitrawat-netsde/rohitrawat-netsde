import type { Key, ReactNode } from 'react';

export interface TableColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'center' | 'right';
  width?: string;
  render: (row: T, index: number) => ReactNode;
}

export interface TableProps<T> {
  columns: TableColumn<T>[];
  data: T[];
  rowKey: (row: T, index: number) => Key;
  caption?: string;
  emptyMessage?: string;
  compact?: boolean;
  className?: string;
}

export function Table<T>({
  columns,
  data,
  rowKey,
  caption,
  emptyMessage = 'No records found.',
  compact = false,
  className,
}: TableProps<T>) {
  const tableClasses = ['ui-table'];
  if (compact) tableClasses.push('ui-table-compact');
  if (className) tableClasses.push(className);

  return (
    <div className="ui-table-wrap">
      <table className={tableClasses.join(' ')}>
        {caption ? <caption className="ui-table-caption">{caption}</caption> : null}
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                style={{
                  textAlign: column.align ?? 'left',
                  width: column.width,
                }}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="ui-table-empty">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row, index) => (
              <tr key={rowKey(row, index)}>
                {columns.map((column) => (
                  <td
                    key={column.key}
                    style={{ textAlign: column.align ?? 'left' }}
                  >
                    {column.render(row, index)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
