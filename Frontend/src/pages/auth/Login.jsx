import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Logo from "../../components/Logo";
import PageLoader from "../../components/PageLoader";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Fingerprint,
  LockKeyhole,
  Mail,
  Sparkles,
  Terminal,
  Users,
  Zap,
} from "lucide-react";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login, isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(email, password);
      navigate(location.state?.from || "/dashboard", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message || "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) return <PageLoader />;
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#F6F3EC] text-[#23291E] selection:bg-[#4D642B]/20">
      {/* Ambient background */}
      <div className="pointer-events-none absolute -left-40 -top-40 h-[30rem] w-[30rem] rounded-full bg-[#4D642B]/[0.08] blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-48 right-[-8rem] h-[34rem] w-[34rem] rounded-full bg-[#7A8F4E]/[0.09] blur-[130px]" />
      <div className="pointer-events-none absolute inset-0 opacity-[0.35] [background-image:linear-gradient(rgba(77,100,43,.07)_1px,transparent_1px),linear-gradient(90deg,rgba(77,100,43,.07)_1px,transparent_1px)] [background-size:54px_54px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-[1440px] items-center px-4 py-6 sm:px-8 lg:px-12">
        <div className="grid w-full overflow-hidden rounded-[2rem] border border-[#D4CCB9] bg-[#FAF8F4]/95 shadow-[0_30px_90px_-30px_rgba(35,41,30,0.14)] backdrop-blur-xl lg:min-h-[700px] lg:grid-cols-[1.04fr_0.96fr]">
          {/* Brand / visual side */}
          <section className="relative hidden flex-col justify-between overflow-hidden border-r border-[#DDD5C5] bg-[#EFEAE0] p-10 lg:flex xl:p-14">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,rgba(77,100,43,.10),transparent_36%),radial-gradient(circle_at_85%_82%,rgba(122,143,78,.09),transparent_38%)]" />
            <div className="absolute -right-28 top-28 h-72 w-72 rounded-full border border-[#4D642B]/15" />
            <div className="absolute -right-16 top-40 h-48 w-48 rounded-full border border-[#4D642B]/15" />

            <div className="relative z-10">
              <Logo />

              <div className="mt-24 max-w-lg">
                <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#4D642B]/25 bg-[#4D642B]/10 px-3.5 py-2 text-xs font-semibold tracking-wide text-[#3F5322]">
                  <Sparkles size={14} />
                  YOUR TEAM'S CREATIVE SPACE
                </div>
                <h1 className="text-5xl font-semibold leading-[1.12] tracking-[-0.045em] text-[#23291E] xl:text-6xl">
                  Great code.
                  <br />
                  <span className="bg-gradient-to-r from-[#4D642B] via-[#5E7835] to-[#748B44] bg-clip-text text-transparent">
                    Better together.
                  </span>
                </h1>
                <p className="mt-6 max-w-md text-base leading-7 text-[#5C6652]">
                  Pick up where your team left off. Your rooms, projects, and
                  ideas are just one sign-in away.
                </p>
              </div>
            </div>

            {/* Decorative live workspace card */}
            <div className="relative z-10 mt-14 max-w-[530px]">
              <div className="rounded-2xl border border-[#D4CCB9] bg-[#FAF8F4] p-5 shadow-lg shadow-[#23291E]/[0.06]">
                <div className="mb-5 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#5C7A33]" />
                    <span className="ml-2 text-xs text-[#68705E]">team-workspace.js</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] font-semibold text-[#4D642B]">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#4D642B]" />
                    LIVE SESSION
                  </div>
                </div>
                <div className="space-y-2.5 font-mono text-[12px] leading-5 text-[#23291E] sm:text-[13px]">
                  <p><span className="font-semibold text-[#6B4E71]">const</span> <span className="font-semibold text-[#3F5322]">team</span> = {"{"}</p>
                  <p className="pl-5"><span className="text-[#68705E]">ideas:</span> <span className="text-[#9A6324]">"shared"</span>,</p>
                  <p className="pl-5"><span className="text-[#68705E]">creativity:</span> <span className="font-semibold text-[#4D642B]">true</span>,</p>
                  <p className="pl-5"><span className="text-[#68705E]">members:</span> <span className="text-[#8F563B]">["you", "teammates"]</span>,</p>
                  <p>{"};"}</p>
                  <p className="pt-1"><span className="font-semibold text-[#6B4E71]">await</span> <span className="font-semibold text-[#3F5322]">team</span>.<span className="text-[#556B2F]">buildSomethingGreat</span>();<span className="ml-1 inline-block h-4 w-1 animate-pulse bg-[#4D642B] align-middle" /></p>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-[#E3DCCD] pt-4">
                  <div className="flex -space-x-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#FAF8F4] bg-[#4D642B] text-[10px] font-bold text-[#F9F7F2]">A</span>
                    <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#FAF8F4] bg-[#6E7F47] text-[10px] font-bold text-[#F9F7F2]">R</span>
                    <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#FAF8F4] bg-[#8C7A53] text-[10px] font-bold text-[#F9F7F2]">S</span>
                  </div>
                  <span className="text-xs text-[#68705E]">3 developers collaborating</span>
                </div>
              </div>
              <div className="mt-5 flex flex-wrap gap-5 text-xs text-[#5C6652]">
                <span className="inline-flex items-center gap-2"><Zap size={14} className="text-[#4D642B]" /> Real-time sync</span>
                <span className="inline-flex items-center gap-2"><Users size={14} className="text-[#5C7A33]" /> Team rooms</span>
                <span className="inline-flex items-center gap-2"><Terminal size={14} className="text-[#6E7F47]" /> Live code runs</span>
              </div>
            </div>
          </section>

          {/* Login side */}
          <section className="relative flex items-center justify-center px-5 py-10 sm:px-10 lg:px-12 xl:px-16">
            <div className="w-full max-w-[430px]">
              <Link to="/" className="mb-12 inline-flex items-center gap-2 text-sm text-[#68705E] transition hover:text-[#3F5322] lg:hidden">
                <ArrowLeft size={16} /> Back to home
              </Link>

              <div className="mb-9">
                <Logo size="lg" showText={false} to={null} className="mb-5 lg:hidden" />
                <p className="mb-3 text-xs font-bold uppercase tracking-[0.24em] text-[#4D642B]">Welcome back</p>
                <h2 className="text-3xl font-semibold tracking-tight text-[#23291E] sm:text-4xl">Sign in to SyncHub</h2>
                <p className="mt-3 text-sm leading-6 text-[#68705E]">
                  Enter your details and get back to building something awesome.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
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
                  <div className="mb-2.5 flex items-center justify-between">
                    <label htmlFor="password" className="block text-sm font-medium text-[#3A4232]">Password</label>
                    <span className="text-[11px] text-[#7A8270]">Keep it secure</span>
                  </div>
                  <div className="group relative">
                    <LockKeyhole size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#7A8270] transition group-focus-within:text-[#4D642B]" />
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      autoComplete="current-password"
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
                  <span className="relative">{loading ? "Signing you in..." : "Sign in to your workspace"}</span>
                  {!loading && <ArrowRight size={17} className="relative transition group-hover:translate-x-1" />}
                </button>
              </form>

              <div className="my-7 flex items-center gap-3">
                <div className="h-px flex-1 bg-[#DDD5C5]" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7A8270]">Secure workspace access</span>
                <div className="h-px flex-1 bg-[#DDD5C5]" />
              </div>

              <div className="flex items-center justify-center gap-2 text-sm text-[#68705E]">
                New to SyncHub?
                <Link to="/register" className="inline-flex items-center gap-1 font-semibold text-[#4D642B] transition hover:text-[#3F5322]">
                  Create an account <ArrowUpRightIcon />
                </Link>
              </div>

              <div className="mt-10 flex items-center justify-center gap-2 text-[11px] text-[#7A8270]">
                <Fingerprint size={14} />
                Your workspace is protected with secure authentication
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
};

const ArrowUpRightIcon = () => <ArrowRight size={14} className="-rotate-45" />;

export default Login;