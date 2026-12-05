"use client";
import { useEffect, useRef } from "react";

/** Accessible modal on top of the native <dialog> (Esc and backdrop click close it). */
export default function Modal({ title, onClose, children, footer, size = "max-w-md" }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    const onCancel = (e) => {
      e.preventDefault();
      onClose();
    };
    dialog?.addEventListener("cancel", onCancel);
    return () => dialog?.removeEventListener("cancel", onCancel);
  }, [onClose]);

  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby="modal-title"
      onClick={(e) => e.target === ref.current && onClose()}
    >
      <div className={`modal-box w-11/12 ${size} border border-line bg-panel p-0 text-white`}>
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h3 id="modal-title" className="text-lg font-semibold">
            {title}
          </h3>
          <button className="btn btn-sm btn-circle btn-ghost" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        <div className="px-5 py-4">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-line px-5 py-4">{footer}</div>}
      </div>
    </dialog>
  );
}
