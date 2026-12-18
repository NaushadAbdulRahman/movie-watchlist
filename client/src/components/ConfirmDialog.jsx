import { useEffect, useRef } from "react";
import { buttonStyles } from "../lib/ui.js";

/** A real <dialog>: it traps keyboard focus and closes with Escape for free. */
export default function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel,
  busy,
  onConfirm,
  onCancel,
}) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onCancel();
      }}
      aria-labelledby="confirm-title"
      className="m-auto w-[min(440px,calc(100vw-32px))] rounded-lg bg-[#172134] p-6 text-text backdrop:bg-[#060a12]/80"
    >
      <h2 id="confirm-title" className="text-xl font-semibold">
        {title}
      </h2>
      <div className="mt-2 text-muted">{children}</div>
      <div className="mt-6 flex justify-end gap-2">
        <button type="button" className={buttonStyles.ghost} onClick={onCancel} disabled={busy}>
          Cancel
        </button>
        <button
          type="button"
          className={buttonStyles.primary}
          onClick={onConfirm}
          disabled={busy}
          autoFocus
        >
          {busy ? "Deleting" : confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
