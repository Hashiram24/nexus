import { ChevronLeft, ChevronRight } from 'lucide-react';

interface Props {
  page: number;
  totalPages: number;
  onPageChange: (p: number) => void;
  totalElements?: number;
  size?: number;
}

export default function Pagination({ page, totalPages, onPageChange, totalElements, size = 12 }: Props) {
  if (totalPages <= 1) return null;

  const pages: (number | '...')[] = [];
  if (totalPages <= 7) {
    for (let i = 0; i < totalPages; i++) pages.push(i);
  } else {
    pages.push(0);
    if (page > 2) pages.push('...');
    for (let i = Math.max(1, page - 1); i <= Math.min(totalPages - 2, page + 1); i++) pages.push(i);
    if (page < totalPages - 3) pages.push('...');
    pages.push(totalPages - 1);
  }

  const from = page * size + 1;
  const to = Math.min((page + 1) * size, totalElements ?? 0);

  return (
    <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100">
      {totalElements !== undefined && (
        <p className="text-xs text-gray-500">Affichage {from}–{to} sur {totalElements.toLocaleString('fr-FR')}</p>
      )}
      <div className="flex items-center gap-1 ml-auto">
        <button onClick={() => onPageChange(page - 1)} disabled={page === 0} className="p-1.5 hover:bg-gray-100 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
          <ChevronLeft size={16} className="text-gray-600" />
        </button>
        {pages.map((p, i) =>
          p === '...' ? (
            <span key={`dots-${i}`} className="px-2 text-gray-400 text-sm">…</span>
          ) : (
            <button key={p} onClick={() => onPageChange(p as number)}
              className={`w-8 h-8 text-sm rounded-lg font-medium transition-colors ${p === page ? 'bg-indigo-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}>
              {(p as number) + 1}
            </button>
          )
        )}
        <button onClick={() => onPageChange(page + 1)} disabled={page === totalPages - 1} className="p-1.5 hover:bg-gray-100 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
          <ChevronRight size={16} className="text-gray-600" />
        </button>
      </div>
    </div>
  );
}
