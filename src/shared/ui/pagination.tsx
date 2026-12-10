import type { PaginationMeta } from '../api/pagination';
import { Button } from './button';

interface PaginationProps {
  meta: PaginationMeta;
  onPageChange: (page: number) => void;
}

export function Pagination({ meta, onPageChange }: PaginationProps) {
  const totalPages = Math.max(meta.totalPages, 1);
  return (
    <nav aria-label="Paginación" className="flex items-center gap-3 text-sm">
      <Button
        variant="secondary"
        disabled={meta.page <= 1}
        onClick={() => onPageChange(meta.page - 1)}
      >
        Anterior
      </Button>
      <span>
        Página {meta.page} de {totalPages} · {meta.total} en total
      </span>
      <Button
        variant="secondary"
        disabled={meta.page >= totalPages}
        onClick={() => onPageChange(meta.page + 1)}
      >
        Siguiente
      </Button>
    </nav>
  );
}
