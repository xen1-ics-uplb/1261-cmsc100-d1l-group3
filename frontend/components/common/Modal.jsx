import Button from "./Button";

function Modal({ isOpen, title, message, onConfirm, onClose, confirmLabel = "Confirm", closeLabel = "Back", confirmVariant = "primary" }) {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="modal-overlay">
      <div
        className="modal-box"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <h2 id="modal-title">{title}</h2>
        <p>{message}</p>

        <div className="modal-actions">
          <Button variant="secondary" onClick={onClose}>
            {closeLabel}
          </Button>

          <Button variant={confirmVariant} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default Modal;