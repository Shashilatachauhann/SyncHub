import Logo from "./Logo";

const PageLoader = ({ label = "Loading..." }) => (
  <div
    role="status"
    aria-live="polite"
    className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-[#F6F3EC] text-[#23291E]"
  >
    <Logo to={null} />
    <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#4D642B]/20 border-t-[#4D642B]" />
    <p className="text-sm text-[#68705E]">{label}</p>
  </div>
);

export default PageLoader;