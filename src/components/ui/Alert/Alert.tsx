export function Alert({ message, onClose }: { message: string | null; onClose?: () => void }) {
  if (!message) return null;
  return (
    <div role="alert" className="flex items-start justify-between gap-3 rounded-lg border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger">
      <span>{message}</span>
      {onClose && (
        <button type="button" onClick={onClose} className="leading-none text-danger/70 hover:text-danger" aria-label="Dismiss">
          ×
        </button>
      )}
    </div>
  );
}
