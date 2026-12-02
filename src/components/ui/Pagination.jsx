export default function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  const buttonClass =
    "rounded-lg bg-gray-700 px-4 py-2 text-white disabled:bg-gray-200 disabled:text-gray-500";

  return (
    <nav aria-label="Pagination" className="mt-8 flex items-center justify-between gap-2">
      <button
        type="button"
        className={buttonClass}
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        Previous
      </button>
      <span className="text-sm font-medium text-gray-700">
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
