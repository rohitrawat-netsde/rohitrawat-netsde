import { Button } from './Button';

export interface PaginationProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  pageSizeOptions?: number[];
}

export function Pagination({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [5, 10, 15],
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startItem = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endItem = Math.min(totalItems, safePage * pageSize);

  const pages = Array.from({ length: totalPages }, (_, idx) => idx + 1);

  return (
    <div className="ui-pagination">
      <div className="ui-pagination-info">
        Showing <strong>{startItem}</strong>–<strong>{endItem}</strong> of{' '}
        <strong>{totalItems}</strong>
      </div>

      <div className="ui-pagination-controls">
        {onPageSizeChange ? (
          <label className="ui-page-size">
            <span>Per page</span>
            <select
              className="ui-select ui-select-sm"
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
        ) : null}

        <div className="ui-pagination-buttons">
          <Button
            size="sm"
            disabled={safePage <= 1}
            onClick={() => onPageChange(safePage - 1)}
          >
            ← Prev
          </Button>
          {pages.map((page) => (
            <Button
              key={page}
              size="sm"
              active={page === safePage}
              onClick={() => onPageChange(page)}
            >
              {page}
            </Button>
          ))}
          <Button
            size="sm"
            disabled={safePage >= totalPages}
            onClick={() => onPageChange(safePage + 1)}
          >
            Next →
          </Button>
        </div>
      </div>
    </div>
  );
}
