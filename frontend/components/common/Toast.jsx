function Toast({ message, type = "success", onClose }) {
  if (!message) {
    return null;
  }

  return (
    <div className={`toast ${type}`} role="status">
      <span>{message}</span>

      <button
        type="button"
        onClick={onClose}
        aria-label="Close notification"
      >
        ×
      </button>
    </div>
  );
}

export default Toast;