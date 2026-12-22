export default function Toast({ toast, onDismiss }) {
  if (!toast) return null;

  return (
    <div className="toast" role="status" aria-live="polite">
      <span className="toast__text">{toast.message}</span>
      {toast.actionLabel && toast.onAction && (
        <button
          type="button"
          className="toast__action"
          onClick={() => {
            toast.onAction();
            onDismiss();
          }}
        >
          {toast.actionLabel}
        </button>
      )}
    </div>
  );
}
