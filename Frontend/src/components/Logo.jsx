import { Link } from "react-router-dom";
import { Code2 } from "lucide-react";

const SIZES = {
  sm: { box: "h-9 w-9 rounded-xl", icon: 19, text: "text-lg", gap: "gap-2.5" },
  md: { box: "h-11 w-11 rounded-2xl", icon: 23, text: "text-xl", gap: "gap-3" },
  lg: { box: "h-12 w-12 rounded-2xl", icon: 24, text: "text-xl", gap: "gap-3" },
};

const Logo = ({ size = "md", showText = true, to = "/", className = "", onClick }) => {
  const s = SIZES[size] || SIZES.md;

  const content = (
    <>
      <span
        className={`flex shrink-0 items-center justify-center border border-[#4D642B]/30 bg-[#4D642B]/12 text-[#3F5322] ${s.box}`}
      >
        <Code2 size={s.icon} />
      </span>
      {showText && (
        <span className={`${s.text} font-bold tracking-tight text-[#23291E]`}>
          Sync<span className="text-[#4D642B]">Hub</span>
        </span>
      )}
    </>
  );

  const classes = `inline-flex items-center ${s.gap} ${className}`;

  if (to === null) {
    return (
      <span className={classes} data-testid="synchub-logo">
        {content}
      </span>
    );
  }

  return (
    <Link to={to} onClick={onClick} className={classes} aria-label="SyncHub home" data-testid="synchub-logo">
      {content}
    </Link>
  );
};

export default Logo;