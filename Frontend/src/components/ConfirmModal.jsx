import { useEffect } from "react";

const ConfirmModal = ({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  danger = false,
  busy = false,
  onConfirm,
  onCancel,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onCancel?.();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#23291E]/45 p-4 backdrop-blur-xs"
      onClick={onCancel}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-2xl border border-[#D4CCB9] bg-[#FAF8F4] p-6 text-[#23291E] shadow-2xl"
      >
        <h2 className="text-lg font-bold text-[#23291E]">{title}</h2>
        {message && <p className="mt-2 text-sm leading-6 text-[#68705E]">{message}</p>}
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="rounded-xl border border-[#CFC6B4] bg-[#EFEAE0] px-4 py-2.5 text-sm font-semibold text-[#3A4232] transition hover:bg-[#E5DEC9] disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className={`rounded-xl px-4 py-2.5 text-sm font-bold transition disabled:opacity-50 ${
              danger
                ? "bg-rose-600 text-white hover:bg-rose-700"
                : "bg-[#4D642B] text-[#F9F7F2] hover:bg-[#3F5322]"
            }`}
          >
            {busy ? "Please wait..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;