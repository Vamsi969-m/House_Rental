import { useEffect, useState } from "react";
import { AlertTriangle, X } from "lucide-react";

function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "danger",
  requireInput = false,
  inputLabel = "",
  inputPlaceholder = "",
  loading = false,
  onConfirm,
  onCancel,
}) {
  const [inputValue, setInputValue] = useState("");
  const [validationError, setValidationError] = useState("");

  useEffect(() => {
    if (open) {
      setInputValue("");
      setValidationError("");
    }
  }, [open]);

  if (!open) return null;

  const handleConfirm = (event) => {
    event.preventDefault();
    if (requireInput && !inputValue.trim()) {
      setValidationError("Please enter a reason to continue.");
      return;
    }
    onConfirm(requireInput ? inputValue.trim() : undefined);
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="confirm-modal-title">
      <div className="modal-card">
        <div className="modal-header">
          <div className="modal-title-row">
            <span className={`modal-icon ${variant}`}>
              <AlertTriangle size={20} />
            </span>
            <h3 id="confirm-modal-title">{title}</h3>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onCancel}
            disabled={loading}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <p className="modal-message">{message}</p>

        <form onSubmit={handleConfirm}>
          {requireInput && (
            <div className="form-group">
              {inputLabel && <label htmlFor="modal-reason-input">{inputLabel}</label>}
              <textarea
                id="modal-reason-input"
                className="form-control"
                rows="3"
                placeholder={inputPlaceholder}
                value={inputValue}
                onChange={(event) => {
                  setInputValue(event.target.value);
                  setValidationError("");
                }}
                autoFocus
              />
              {validationError && (
                <p className="location-error">{validationError}</p>
              )}
            </div>
          )}

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-outline"
              onClick={onCancel}
              disabled={loading}
            >
              {cancelLabel}
            </button>
            <button
              type="submit"
              className={`btn ${variant === "danger" ? "btn-danger" : "btn-primary"}`}
              disabled={loading}
            >
              {loading ? "Processing..." : confirmLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ConfirmModal;
