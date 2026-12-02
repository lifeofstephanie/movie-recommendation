export default function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  const buttonClass =
    "secondary-action";

  return (
    <nav aria-label="Pagination" className="mt-8 flex items-center justify-between gap-2 border-t border-[var(--border-color)] pt-5">
      <button
        type="button"
        className={buttonClass}
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        Previous
      </button>
      <span aria-live="polite" className="text-sm font-medium text-gray-700">
        Page {page} of {totalPages}
      </span>
      <button
        type="button"
        className={buttonClass}
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Next
      </button>
    </nav>
  );
}
