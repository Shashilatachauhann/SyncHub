import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Copy, LayoutDashboard, Menu } from "lucide-react";
import Logo from "../Logo";


const EditorHeader = ({
  compact,
  title,
  subtitle,
  statusLabel,
  statusOk,
  showCopyId,
  copied,
  onCopyId,
  onDashboard,
  menuItems,
}) => {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (e.type === "keydown" ? e.key === "Escape" : !wrapRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  const items = menuItems.filter((item) => !item.hidden);

  return (
    <header className="z-30 flex shrink-0 items-center justify-between gap-3 border-b border-[#DDD5C5] bg-[#F6F3EC] px-3 py-2.5 pt-[max(0.625rem,env(safe-area-inset-top))] text-[#23291E] sm:px-6 sm:py-3">
      <div className="flex min-w-0 items-center gap-3">
        {!compact && (
          <button
            onClick={onDashboard}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#CFC6B4] bg-[#FAF8F4] text-[#3A4232] transition hover:border-[#4D642B]/50 hover:text-[#3F5322]"
            title="Back to dashboard"
            aria-label="Back to dashboard"
          >
            <ArrowLeft size={16} />
          </button>
        )}
        <Logo size="sm" onClick={(e) => { e.preventDefault(); onDashboard(); }} />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-[#23291E]" data-testid="editor-title">{title}</p>
          {!compact && (
            <p className="truncate text-[10px] font-medium uppercase tracking-[0.16em] text-[#68705E]">{subtitle}</p>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <div className="flex items-center gap-2 rounded-full border border-[#D4CCB9] bg-[#FAF8F4] px-2.5 py-2 sm:px-3" title={statusLabel}>
          <span className={`h-2 w-2 rounded-full ${statusOk ? "bg-emerald-600 shadow-[0_0_8px_rgba(5,150,105,0.45)]" : "bg-amber-500"}`} />
          {!compact && <span className="text-[11px] font-semibold text-[#3A4232]">{statusLabel}</span>}
        </div>

        {!compact && showCopyId && (
          <button
            onClick={onCopyId}
            className="inline-flex items-center gap-2 rounded-xl border border-[#4D642B]/35 bg-[#4D642B]/12 px-3 py-2 text-xs font-bold text-[#3F5322] transition hover:border-[#4D642B]/60 hover:bg-[#4D642B]/20"
          >
            <Copy size={13} /> {copied ? "Copied!" : "Copy room ID"}
          </button>
        )}
        {!compact && (
          <button
            onClick={onDashboard}
            className="inline-flex items-center gap-2 rounded-xl bg-[#4D642B] px-4 py-2 text-xs font-bold text-[#F9F7F2] transition hover:bg-[#3F5322]"
          >
            <LayoutDashboard size={13} /> Dashboard
          </button>
        )}

        <div ref={wrapRef} className="relative">
          <button
            onClick={() => setOpen((v) => !v)}
            aria-label="Open menu"
            aria-haspopup="menu"
            aria-expanded={open}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#CFC6B4] bg-[#FAF8F4] text-[#23291E] transition hover:border-[#4D642B]/50 hover:text-[#3F5322]"
          >
            <Menu size={17} />
          </button>
          {open && (
            <div role="menu" className="absolute right-0 top-11 z-50 w-60 overflow-hidden rounded-2xl border border-[#D4CCB9] bg-[#FAF8F4] py-1.5 shadow-xl">
              {items.map(({ key, label, icon: Icon, onClick, danger }) => (
                <button
                  key={key}
                  role="menuitem"
                  onClick={() => { setOpen(false); onClick(); }}
                  className={`flex w-full items-center gap-3 px-4 py-3 text-left text-sm font-medium transition ${
                    danger ? "text-rose-700 hover:bg-rose-500/10" : "text-[#23291E] hover:bg-[#EFEAE0]"
                  }`}
                >
                  <Icon size={16} className="shrink-0" />
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default EditorHeader;