export function Alert({ message, onClose }: { message: string | null; onClose?: () => void }) {
  if (!message) return null;
  return (
    <div role="alert" className="flex items-start justify-between gap-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
      <span>{message}</span>
      {onClose && (
        <button type="button" onClick={onClose} className="text-red-500 hover:text-red-700" aria-label="Dismiss">
          ×
        </button>
      )}
    </div>
  );
}
