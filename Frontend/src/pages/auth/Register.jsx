import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Logo from "../../components/Logo";
import PageLoader from "../../components/PageLoader";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Code2,
  Eye,
  EyeOff,
  Mail,
  ShieldCheck,
  Sparkles,
  UserRound,
  Users,
  Zap,
} from "lucide-react";

const Register = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { register, isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await register(name, email, password);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message || "Registration failed. Try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) return <PageLoader />;
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#F6F3EC] text-[#23291E] selection:bg-[#4D642B]/20">
      <div className="pointer-events-none absolute -right-40 -top-44 h-[34rem] w-[34rem] rounded-full bg-[#7A8F4E]/[0.09] blur-[130px]" />
      <div className="pointer-events-none absolute -bottom-48 left-[-10rem] h-[34rem] w-[34rem] rounded-full bg-[#4D642B]/[0.08] blur-[130px]" />
      <div className="pointer-events-none absolute inset-0 opacity-[0.35] [background-image:radial-gradient(rgba(77,100,43,.22)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-[1440px] items-center px-4 py-6 sm:px-8 lg:px-12">
        <div className="grid w-full overflow-hidden rounded-[2rem] border border-[#D4CCB9] bg-[#FAF8F4]/95 shadow-[0_30px_90px_-30px_rgba(35,41,30,0.14)] backdrop-blur-xl lg:min-h-[720px] lg:grid-cols-[0.9fr_1.1fr]">
          {/* Welcome panel */}
          <section className="relative hidden flex-col justify-between overflow-hidden border-r border-[#DDD5C5] bg-[#EFEAE0] p-10 lg:flex xl:p-14">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_78%_22%,rgba(122,143,78,.11),transparent_34%),radial-gradient(circle_at_15%_88%,rgba(77,100,43,.10),transparent_38%)]" />
            <div className="absolute -bottom-24 -right-24 h-96 w-96 rounded-full border border-[#4D642B]/15" />
            <div className="absolute -bottom-10 -right-10 h-64 w-64 rounded-full border border-[#4D642B]/15" />

            <div className="relative z-10">
              <Logo />

              <div className="mt-24 max-w-lg">
                <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#4D642B]/25 bg-[#4D642B]/10 px-3.5 py-2 text-xs font-semibold tracking-wide text-[#3F5322]">
                  <Sparkles size={14} />
                  BUILD YOUR NEXT BIG IDEA
                </div>
                <h1 className="text-5xl font-semibold leading-[1.12] tracking-[-0.045em] text-[#23291E] xl:text-6xl">
                  One account.
                  <br />
                  <span className="bg-gradient-to-r from-[#4D642B] via-[#5E7835] to-[#748B44] bg-clip-text text-transparent">
                    Endless possibilities.
                  </span>
                </h1>
                <p className="mt-6 max-w-md text-base leading-7 text-[#5C6652]">
                  Create your space, invite your people, and turn those
                  late-night coding ideas into something real.
                </p>
              </div>
            </div>

            <div className="relative z-10 mt-14">
              <div className="rounded-2xl border border-[#D4CCB9] bg-[#FAF8F4] p-5 shadow-lg shadow-[#23291E]/[0.06]">
                <div className="mb-5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#5C7A33]" />
                    <span className="ml-2 text-xs text-[#68705E]">welcome-to-synhub</span>
                  </div>
                  <span className="rounded-md bg-[#4D642B]/12 px-2 py-1 text-[10px] font-semibold text-[#3F5322]">NEW SPACE</span>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 rounded-xl border border-[#E3DCCD] bg-[#F6F3EC] p-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#4D642B]/12 text-[#3F5322]"><Code2 size={17} /></span>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-[#23291E]">Your coding workspace</p>
                      <p className="mt-0.5 text-xs text-[#68705E]">Projects, editor & execution</p>
                    </div>
                    <Check size={17} className="text-[#4D642B]" />
                  </div>
                  <div className="flex items-center gap-3 rounded-xl border border-[#E3DCCD] bg-[#F6F3EC] p-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#5E7835]/12 text-[#4D642B]"><Users size={17} /></span>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-[#23291E]">Your people</p>
                      <p className="mt-0.5 text-xs text-[#68705E]">Collaborate in real time</p>
                    </div>
                    <Check size={17} className="text-[#4D642B]" />
                  </div>
                  <div className="flex items-center gap-3 rounded-xl border border-[#E3DCCD] bg-[#F6F3EC] p-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#6E7F47]/15 text-[#4D642B]"><Zap size={17} /></span>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-[#23291E]">Your momentum</p>
                      <p className="mt-0.5 text-xs text-[#68705E]">Code, run, save, repeat</p>
                    </div>
                    <Check size={17} className="text-[#4D642B]" />
                  </div>
                </div>
              </div>
              <p className="mt-5 flex items-center gap-2 text-xs text-[#5C6652]">
                <ShieldCheck size={14} className="text-[#4D642B]" />
                A focused space for makers and teams
              </p>
            </div>
          </section>

          {/* Registration form */}
          <section className="relative flex items-center justify-center px-5 py-10 sm:px-10 lg:px-12 xl:px-16">
            <div className="w-full max-w-[440px]">
              <Link to="/" className="mb-10 inline-flex items-center gap-2 text-sm text-[#68705E] transition hover:text-[#3F5322] lg:hidden">
                <ArrowUpRight size={15} className="-rotate-45" /> Back to home
              </Link>

              <div className="mb-8">
                <Logo size="lg" showText={false} to={null} className="mb-5 lg:hidden" />
                <p className="mb-3 text-xs font-bold uppercase tracking-[0.24em] text-[#4D642B]">Get started for free</p>
                <h2 className="text-3xl font-semibold tracking-tight text-[#23291E] sm:text-4xl">Create your account</h2>
                <p className="mt-3 text-sm leading-6 text-[#68705E]">
                  Join the workspace where great ideas become great code.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label htmlFor="name" className="mb-2.5 block text-sm font-medium text-[#3A4232]">Full name</label>
                  <div className="group relative">
                    <UserRound size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#7A8270] transition group-focus-within:text-[#4D642B]" />
                    <input
                      id="name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="What should we call you?"
                      autoComplete="name"
                      required
                      className="w-full rounded-xl border border-[#CFC6B4] bg-[#F6F3EC] py-3.5 pl-12 pr-4 text-sm text-[#23291E] outline-none transition placeholder:text-[#8A9280] hover:border-[#B8AE9A] focus:border-[#4D642B] focus:bg-[#FAF8F4] focus:ring-4 focus:ring-[#4D642B]/[0.10]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="email" className="mb-2.5 block text-sm font-medium text-[#3A4232]">Email address</label>
                  <div className="group relative">
                    <Mail size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#7A8270] transition group-focus-within:text-[#4D642B]" />
                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      autoComplete="email"
                      required
                      className="w-full rounded-xl border border-[#CFC6B4] bg-[#F6F3EC] py-3.5 pl-12 pr-4 text-sm text-[#23291E] outline-none transition placeholder:text-[#8A9280] hover:border-[#B8AE9A] focus:border-[#4D642B] focus:bg-[#FAF8F4] focus:ring-4 focus:ring-[#4D642B]/[0.10]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="password" className="mb-2.5 block text-sm font-medium text-[#3A4232]">Create password</label>
                  <div className="group relative">
                    <ShieldCheck size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#7A8270] transition group-focus-within:text-[#4D642B]" />
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      autoComplete="new-password"
                      minLength={6}
                      required
                      className="w-full rounded-xl border border-[#CFC6B4] bg-[#F6F3EC] py-3.5 pl-12 pr-12 text-sm text-[#23291E] outline-none transition placeholder:text-[#8A9280] hover:border-[#B8AE9A] focus:border-[#4D642B] focus:bg-[#FAF8F4] focus:ring-4 focus:ring-[#4D642B]/[0.10]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((value) => !value)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-2 text-[#7A8270] transition hover:bg-[#EFEAE0] hover:text-[#3F5322]"
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                  <p className="mt-2 text-[11px] text-[#7A8270]">Use 6 or more characters.</p>
                </div>

                {error && (
                  <div role="alert" className="rounded-xl border border-rose-600/25 bg-rose-500/[0.08] px-4 py-3 text-sm text-rose-700">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="group relative mt-2 flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-[#4D642B] to-[#5E7835] px-5 py-3.5 text-sm font-bold text-[#F9F7F2] shadow-[0_10px_30px_-10px_rgba(77,100,43,.45)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_35px_-8px_rgba(77,100,43,.5)] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span className="absolute inset-0 translate-y-full bg-white/15 transition group-hover:translate-y-0" />
                  <span className="relative">{loading ? "Creating your account..." : "Create my account"}</span>
                  {!loading && <ArrowRight size={17} className="relative transition group-hover:translate-x-1" />}
                </button>
              </form>

              <div className="my-7 flex items-center gap-3">
                <div className="h-px flex-1 bg-[#DDD5C5]" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7A8270]">Your next chapter starts here</span>
                <div className="h-px flex-1 bg-[#DDD5C5]" />
              </div>

              <div className="flex flex-wrap items-center justify-center gap-1.5 text-sm text-[#68705E]">
                Already part of SyncHub?
                <Link to="/login" className="inline-flex items-center gap-1 font-semibold text-[#4D642B] transition hover:text-[#3F5322]">
                  Sign in <ArrowUpRight size={14} />
                </Link>
              </div>

              <p className="mt-9 text-center text-[11px] leading-5 text-[#7A8270]">
                By creating an account, you're ready to collaborate, create, and ship together.
              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
};

export default Register;