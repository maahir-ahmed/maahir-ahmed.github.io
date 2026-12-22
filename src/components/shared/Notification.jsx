import { useEffect, useState } from 'react';

const DISMISS_MS = 5000;

// Errors interrupt a screen reader (role="alert"); everything else waits its
// turn. The auto-dismiss timer pauses while the toast is hovered or focused,
// so a long message can always be finished.
export default function Notification({ message, type = 'info', onClose }) {
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return undefined;
    const timer = setTimeout(onClose, DISMISS_MS);
    return () => clearTimeout(timer);
  }, [message, onClose, paused]);

  const kind = ['success', 'error', 'info'].includes(type) ? type : 'info';

  return (
    <div
      className={`notification-toast notification-${kind}`}
      role={kind === 'error' ? 'alert' : 'status'}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <span>{message}</span>
      <button type="button" onClick={onClose} className="notification-close-btn" aria-label="Dismiss notification">
        <span aria-hidden="true">&times;</span>
      </button>
    </div>
  );
}
