import React from 'react';

const ToastContainer = ({ toasts, onDismiss }) => {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="toast-stack" aria-live="polite" aria-atomic="true">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`toast-item${toast.type === 'error' ? ' is-error' : ''}`}
          role={toast.type === 'error' ? 'alert' : 'status'}
        >
          <span>{toast.message}</span>

          {toast.actionLabel && toast.onAction && (
            <button
              type="button"
              className="toast-action-btn"
              onClick={() => {
                toast.onAction();
                onDismiss(toast.id);
              }}
            >
              {toast.actionLabel}
            </button>
          )}

          <button
            type="button"
            className="toast-close-btn"
            onClick={() => onDismiss(toast.id)}
            aria-label="Dismiss notification"
          >
            &times;
          </button>
        </div>
      ))}
    </div>
  );
};

export default ToastContainer;
