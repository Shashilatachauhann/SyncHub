import { useEffect, useState } from "react";

const PromptForm = ({
  title,
  label,
  defaultValue = "",
  placeholder = "",
  confirmLabel = "Save",
  maxLength = 100,
  busy = false,
  onSubmit,
  onCancel,
}) => {
  const [value, setValue] = useState(defaultValue);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onCancel?.();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  const trimmed = value.trim();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!trimmed || busy) return;
    onSubmit?.(trimmed);
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#23291E]/45 p-4 backdrop-blur-xs"
      onClick={onCancel}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-2xl border border-[#D4CCB9] bg-[#FAF8F4] p-6 text-[#23291E] shadow-2xl"
      >
        <h2 className="text-lg font-bold text-[#23291E]">{title}</h2>
        <label htmlFor="prompt-input" className="mt-4 block text-xs font-medium text-[#3A4232]">
          {label}
        </label>
        <input
          id="prompt-input"
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          maxLength={maxLength}
          className="mt-2 h-11 w-full rounded-xl border border-[#CFC6B4] bg-[#F6F3EC] px-3 text-sm text-[#23291E] outline-none placeholder:text-[#8A9280] focus:border-[#4D642B]"
        />
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-[#CFC6B4] bg-[#EFEAE0] px-4 py-2.5 text-sm font-semibold text-[#3A4232] transition hover:bg-[#E5DEC9]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!trimmed || busy}
            className="rounded-xl bg-[#4D642B] px-4 py-2.5 text-sm font-bold text-[#F9F7F2] transition hover:bg-[#3F5322] disabled:opacity-50"
          >
            {busy ? "Saving..." : confirmLabel}
          </button>
        </div>
      </form>
    </div>
  );
};


const PromptModal = ({ open, ...props }) => (open ? <PromptForm {...props} /> : null);

export default PromptModal;