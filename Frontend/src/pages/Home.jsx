import Logo from "../components/Logo";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Code2,
  GitBranch,
  MessageSquare,
  Play,
  Sparkles,
  Terminal,
  UsersRound,
  WandSparkles,
} from "lucide-react";
import { Link } from "react-router-dom";

const features = [
  {
    number: "01",
    icon: UsersRound,
    title: "Think out loud. Build together.",
    description:
      "A shared room where every keystroke, idea, and teammate stays in sync. No more screen-sharing gymnastics.",
    accent: "olive",
  },
  {
    number: "02",
    icon: Code2,
    title: "Your editor. Your flow.",
    description:
      "A focused Monaco-powered coding space with multiple languages, clean controls, and room to think.",
    accent: "moss",
  },
  {
    number: "03",
    icon: Terminal,
    title: "Make it run. Make it real.",
    description:
      "Execute code with custom input, inspect output, and save projects so the next session starts right where you left off.",
    accent: "sage",
  },
];

const codeLines = [
  { n: "01", parts: <><span className="font-semibold text-[#6B4E71]">const</span> <span className="font-semibold text-[#3F5322]">future</span> = {"{"}</> },
  { n: "02", parts: <>&nbsp;&nbsp;<span className="text-[#68705E]">people:</span> <span className="text-[#9A6324]">"great minds"</span>,</> },
  { n: "03", parts: <>&nbsp;&nbsp;<span className="text-[#68705E]">ideas:</span> <span className="font-semibold text-[#4D642B]">"unlimited"</span>,</> },
  { n: "04", parts: <>&nbsp;&nbsp;<span className="text-[#68705E]">workflow:</span> <span className="text-[#8F563B]">"in-sync"</span>,</> },
  { n: "05", parts: <>{"};"}</> },
  { n: "06", parts: <><span className="font-semibold text-[#6B4E71]">await</span> <span className="font-semibold text-[#3F5322]">future</span>.<span className="text-[#556B2F]">build</span>();</> },
];

const Home = () => {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#F6F3EC] text-[#23291E] selection:bg-[#4D642B]/20">
      {/* Atmospheric background */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-52 top-20 h-[38rem] w-[38rem] rounded-full bg-[#4D642B]/[0.08] blur-[150px]" />
        <div className="absolute -right-56 top-40 h-[42rem] w-[42rem] rounded-full bg-[#7A8F4E]/[0.09] blur-[160px]" />
        <div className="absolute left-[42%] top-[52rem] h-[30rem] w-[30rem] rounded-full bg-[#8C7A53]/[0.08] blur-[150px]" />
        <div className="absolute inset-0 opacity-[0.35] [background-image:linear-gradient(rgba(77,100,43,.07)_1px,transparent_1px),linear-gradient(90deg,rgba(77,100,43,.07)_1px,transparent_1px)] [background-size:72px_72px] [mask-image:linear-gradient(to_bottom,black,transparent_80%)]" />
      </div>

      <header className="relative z-20 border-b border-[#DDD5C5] bg-[#F6F3EC]/85 backdrop-blur-2xl">
        <nav className="mx-auto flex max-w-[1380px] items-center justify-between px-5 py-4 sm:px-8 lg:px-12">
          <Logo />

          <div className="hidden items-center gap-8 text-[13px] font-medium text-[#5C6652] md:flex">
            <a href="#experience" className="transition hover:text-[#3F5322]">Experience</a>
            <a href="#features" className="transition hover:text-[#3F5322]">Why SyncHub</a>
            <a href="#start" className="transition hover:text-[#3F5322]">Get started</a>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link to="/login" className="rounded-xl px-3 py-2.5 text-sm font-semibold text-[#3A4232] transition hover:text-[#23291E] sm:px-4">Log in</Link>
            <Link to="/register" className="group inline-flex items-center gap-2 rounded-xl bg-[#4D642B] px-4 py-2.5 text-sm font-extrabold text-[#F9F7F2] shadow-[0_8px_25px_-10px_rgba(77,100,43,.55)] transition hover:-translate-y-0.5 hover:bg-[#3F5322] sm:px-5">
              Join SyncHub <ArrowUpRight size={16} className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </nav>
      </header>

      <main className="relative z-10">
        {/* Hero */}
        <section id="experience" className="mx-auto grid max-w-[1380px] items-center gap-16 px-5 pb-24 pt-16 sm:px-8 sm:pt-24 lg:grid-cols-[0.94fr_1.06fr] lg:gap-10 lg:px-12 lg:pb-32 lg:pt-28">
          <div className="relative z-10 max-w-[650px]">
            <div className="mb-7 inline-flex items-center gap-2.5 rounded-full border border-[#4D642B]/25 bg-[#4D642B]/10 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#3F5322] sm:text-xs">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#4D642B] opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#4D642B]" />
              </span>
              The future of coding is collaborative
            </div>

            <h1 className="text-[3.55rem] font-black leading-[0.98] tracking-[-0.075em] text-[#23291E] sm:text-7xl lg:text-[5.9rem]">
              Code is
              <br />
              <span className="relative inline-block">
                better
                <span className="absolute -bottom-1 left-1 h-[7px] w-[92%] -rotate-[2deg] rounded-full bg-gradient-to-r from-[#4D642B] via-[#6E8B3D] to-transparent opacity-85 sm:h-[9px]" />
              </span>
              <br />
              <span className="bg-gradient-to-r from-[#4D642B] via-[#5E7835] to-[#748B44] bg-clip-text text-transparent">together.</span>
            </h1>

            <p className="mt-8 max-w-[520px] text-[15px] leading-8 text-[#5C6652] sm:text-lg sm:leading-9">
              Stop coding in silos. Bring your people into one live workspace to create, collaborate, run, and ship — without breaking your flow.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link to="/register" className="group inline-flex min-h-[54px] items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-[#4D642B] to-[#5E7835] px-7 text-sm font-black text-[#F9F7F2] shadow-[0_14px_35px_-12px_rgba(77,100,43,.5)] transition hover:-translate-y-1 hover:shadow-[0_18px_40px_-12px_rgba(77,100,43,.55)]">
                Create your workspace <ArrowRight size={18} className="transition group-hover:translate-x-1" />
              </Link>
              <Link to="/login" className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-2xl border border-[#CFC6B4] bg-[#FAF8F4] px-6 text-sm font-bold text-[#23291E] transition hover:border-[#4D642B]/50 hover:bg-[#EFEAE0]">
                I already have an account <ArrowUpRight size={16} />
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[#DDD5C5] pt-6 text-xs font-medium text-[#68705E] sm:text-sm">
              <span className="inline-flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-[#4D642B]" /> Real-time editing</span>
              <span className="inline-flex items-center gap-2"><UsersRound size={14} className="text-[#5C7A33]" /> Team rooms</span>
              <span className="inline-flex items-center gap-2"><Terminal size={14} className="text-[#6E7F47]" /> Code execution</span>
            </div>
          </div>

          {/* Distinctive floating workspace composition */}
          <div className="relative mx-auto w-full max-w-[690px] lg:ml-auto">
            <div aria-hidden="true" className="absolute -inset-8 rounded-[3rem] bg-gradient-to-br from-[#4D642B]/[0.12] via-[#7A8F4E]/[0.08] to-[#8C7A53]/[0.10] blur-3xl" />
            <div aria-hidden="true" className="absolute -right-10 top-[-3rem] h-44 w-44 rounded-full border border-[#4D642B]/20 sm:-right-14 sm:h-56 sm:w-56">
              <div className="absolute left-5 top-7 h-3 w-3 rounded-full bg-[#4D642B]" />
            </div>
            <div aria-hidden="true" className="absolute -bottom-10 -left-9 h-32 w-32 rounded-full border border-[#4D642B]/15">
              <div className="absolute bottom-4 right-2 h-2.5 w-2.5 rounded-full bg-[#6E7F47]" />
            </div>

            <div className="relative rotate-[1deg] rounded-[26px] border border-[#CFC6B4] bg-[#EFEAE0]/95 p-2.5 shadow-[0_35px_90px_-30px_rgba(35,41,30,.18)] backdrop-blur-xl transition duration-500 hover:rotate-0 sm:p-3">
              <div className="overflow-hidden rounded-[19px] border border-[#D4CCB9] bg-[#FAF8F4]">
                <div className="flex items-center justify-between border-b border-[#DDD5C5] bg-[#EFEAE0] px-4 py-3 sm:px-5">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#5C7A33]" />
                    <span className="ml-2 text-[10px] font-semibold tracking-wide text-[#68705E] sm:text-xs">SYNC / WORKSPACE</span>
                  </div>
                  <div className="flex items-center gap-1.5 rounded-full border border-[#4D642B]/25 bg-[#4D642B]/10 px-2.5 py-1 text-[9px] font-bold text-[#3F5322] sm:text-[10px]">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#4D642B]" /> LIVE SESSION
                  </div>
                </div>

                <div className="grid min-h-[300px] grid-cols-[1fr_118px] sm:min-h-[390px] sm:grid-cols-[1fr_178px]">
                  <div className="min-w-0 p-3.5 sm:p-6">
                    <div className="mb-5 flex items-center justify-between">
                      <div className="flex items-center gap-2 text-[10px] text-[#5C6652] sm:text-xs"><Code2 size={14} className="text-[#4D642B]" /> collab-session.js <span className="text-[#9AA190]">/</span> main</div>
                      <div className="flex -space-x-2">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#FAF8F4] bg-[#4D642B] text-[8px] font-black text-[#F9F7F2] sm:h-7 sm:w-7">A</span>
                        <span className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#FAF8F4] bg-[#6E7F47] text-[8px] font-black text-[#F9F7F2] sm:h-7 sm:w-7">J</span>
                        <span className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#FAF8F4] bg-[#8C7A53] text-[8px] font-black text-[#F9F7F2] sm:h-7 sm:w-7">M</span>
                      </div>
                    </div>

                    <div className="space-y-2.5 font-mono text-[10px] leading-6 sm:space-y-3 sm:text-[13px] sm:leading-7">
                      {codeLines.map((line) => (
                        <div key={line.n} className="flex min-w-0">
                          <span className="mr-4 w-5 shrink-0 select-none text-right text-[#9AA190]">{line.n}</span>
                          <span className="whitespace-pre text-[#23291E]">{line.parts}</span>
                        </div>
                      ))}
                      <div className="ml-9 inline-flex items-center gap-1.5 rounded-md border border-[#4D642B]/25 bg-[#4D642B]/10 px-2 py-1 text-[9px] font-medium text-[#3F5322] sm:text-[10px]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#4D642B]" /> Jamie is typing...
                      </div>
                    </div>

                    <div className="mt-7 flex items-center gap-2 border-t border-[#E3DCCD] pt-4 text-[9px] text-[#68705E] sm:text-[10px]">
                      <GitBranch size={12} className="text-[#4D642B]" /> main
                      <span className="mx-1 text-[#9AA190]">·</span>
                      <span className="font-medium text-[#3F5322]">All changes saved</span>
                    </div>
                  </div>

                  <aside className="flex min-w-0 flex-col border-l border-[#DDD5C5] bg-[#F6F3EC]">
                    <div className="flex items-center gap-1.5 border-b border-[#DDD5C5] bg-[#EFEAE0]/60 px-2.5 py-3 text-[9px] font-bold uppercase tracking-wider text-[#5C6652] sm:gap-2 sm:px-3 sm:text-[10px]">
                      <MessageSquare size={12} className="text-[#4D642B]" /> Team chat
                    </div>
                    <div className="flex flex-1 flex-col justify-between gap-4 p-2.5 sm:p-3.5">
                      <div className="space-y-4">
                        <div>
                          <p className="mb-1 text-[9px] font-bold text-[#4D642B] sm:text-[10px]">Alex <span className="font-normal text-[#7D8573]">10:42</span></p>
                          <div className="rounded-lg rounded-tl-none border border-[#D8D0C0] bg-[#ECE6D8] p-2 text-[9px] leading-4 text-[#23291E] sm:text-[10px]">This flow is clean 🔥</div>
                        </div>
                        <div>
                          <p className="mb-1 text-[9px] font-bold text-[#4D642B] sm:text-[10px]">You <span className="font-normal text-[#7D8573]">10:43</span></p>
                          <div className="rounded-lg rounded-tr-none bg-[#4D642B] p-2 text-[9px] leading-4 text-[#F9F7F2] sm:text-[10px]">Let's ship it!</div>
                        </div>
                      </div>
                      <div className="rounded-lg border border-[#CFC6B4] bg-[#FAF8F4] px-2 py-2 text-[9px] text-[#8A9280]">Message your team…</div>
                    </div>
                  </aside>
                </div>

                <div className="flex items-center justify-between border-t border-[#DDD5C5] bg-[#EFEAE0] px-4 py-2.5 sm:px-5">
                  <span className="text-[9px] text-[#68705E] sm:text-[10px]">JavaScript <span className="mx-1 text-[#9AA190]">/</span> UTF-8</span>
                  <span className="inline-flex items-center gap-1.5 text-[9px] font-semibold text-[#3F5322] sm:text-[10px]"><Check size={12} /> Synced across team</span>
                </div>
              </div>
            </div>

            {/* Floating status chips */}
            <div className="absolute -left-4 top-[18%] hidden items-center gap-2.5 rounded-2xl border border-[#D4CCB9] bg-[#FAF8F4]/95 px-3.5 py-3 shadow-xl backdrop-blur-xl sm:flex lg:-left-12">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#4D642B]/12 text-[#3F5322]"><UsersRound size={17} /></span>
              <span><strong className="block text-xs text-[#23291E]">Team connected</strong><small className="text-[10px] text-[#68705E]">3 people online</small></span>
            </div>
            <div className="absolute -bottom-7 right-2 hidden items-center gap-2.5 rounded-2xl border border-[#D4CCB9] bg-[#FAF8F4]/95 px-3.5 py-3 shadow-xl backdrop-blur-xl sm:flex lg:-right-5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#5E7835]/12 text-[#4D642B]"><Play size={16} fill="currentColor" /></span>
              <span><strong className="block text-xs text-[#23291E]">Code executed</strong><small className="text-[10px] text-[#68705E]">Output looks good</small></span>
              <span className="ml-2 h-2 w-2 rounded-full bg-emerald-600" />
            </div>
          </div>
        </section>

        {/* Feature section */}
        <section id="features" className="relative border-y border-[#DDD5C5] bg-[#EFEAE0]/80">
          <div className="mx-auto max-w-[1380px] px-5 py-20 sm:px-8 sm:py-24 lg:px-12">
            <div className="mb-12 flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="mb-4 inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.22em] text-[#4D642B]"><WandSparkles size={14} /> Not just another code editor</p>
                <h2 className="text-3xl font-black leading-tight tracking-[-0.05em] text-[#23291E] sm:text-5xl">Your whole dev flow.<br /><span className="text-[#68705E]">One shared space.</span></h2>
              </div>
              <p className="max-w-sm text-sm leading-7 text-[#68705E]">Less tool-hopping. More problem-solving. Everything your coding session needs, connected in one place.</p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {features.map(({ number, icon: Icon, title, description, accent }) => (
                <article key={number} className="group relative overflow-hidden rounded-[22px] border border-[#D4CCB9] bg-[#FAF8F4] p-6 transition duration-300 hover:-translate-y-1 hover:border-[#4D642B]/45 hover:shadow-lg hover:shadow-[#23291E]/[0.05] sm:p-7">
                  <div className="absolute -right-12 -top-12 h-36 w-36 rounded-full bg-[#4D642B]/[0.05] blur-2xl transition group-hover:bg-[#4D642B]/[0.10]" />
                  <div className="relative flex items-center justify-between">
                    <span className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${
                      accent === "moss"
                        ? "border-[#5E7835]/25 bg-[#5E7835]/12 text-[#4D642B]"
                        : accent === "sage"
                          ? "border-[#6E7F47]/25 bg-[#6E7F47]/15 text-[#3F5322]"
                          : "border-[#4D642B]/25 bg-[#4D642B]/12 text-[#3F5322]"
                    }`}>
                      <Icon size={22} />
                    </span>
                    <span className="font-mono text-xs text-[#7A8270]">{number} / 03</span>
                  </div>
                  <h3 className="relative mt-8 text-xl font-bold tracking-tight text-[#23291E]">{title}</h3>
                  <p className="relative mt-3 text-sm leading-7 text-[#5C6652]">{description}</p>
                  <div className="relative mt-7 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.17em] text-[#4D642B]">
                    <span className="h-px w-7 bg-[#4D642B]/50" /> Built into SyncHub
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section id="start" className="px-5 py-20 sm:px-8 sm:py-28 lg:px-12">
          <div className="relative mx-auto max-w-[1380px] overflow-hidden rounded-[30px] border border-[#4D642B]/25 bg-gradient-to-br from-[#EFEAE0] via-[#E8E1D2] to-[#DFE0CD] px-7 py-12 shadow-lg shadow-[#23291E]/[0.06] sm:px-12 sm:py-16 lg:px-16">
            <div aria-hidden="true" className="absolute -right-20 -top-40 h-[28rem] w-[28rem] rounded-full border border-[#4D642B]/15" />
            <div aria-hidden="true" className="absolute -right-4 -top-24 h-[22rem] w-[22rem] rounded-full border border-[#4D642B]/10" />
            <div aria-hidden="true" className="absolute right-24 top-10 h-52 w-52 rounded-full bg-[#4D642B]/10 blur-[80px]" />
            <div className="relative flex flex-col items-start justify-between gap-9 md:flex-row md:items-center">
              <div className="max-w-2xl">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#4D642B]/25 bg-[#FAF8F4]/85 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#3F5322]"><Sparkles size={12} /> Your next commit starts here</div>
                <h2 className="text-3xl font-black leading-tight tracking-[-0.05em] text-[#23291E] sm:text-5xl">Got an idea?<br /><span className="text-[#4D642B]">Bring your people.</span></h2>
                <p className="mt-4 max-w-lg text-sm leading-7 text-[#5C6652] sm:text-base">Create your workspace and make the next great thing — one shared line of code at a time.</p>
              </div>
              <Link to="/register" className="group inline-flex min-h-[54px] shrink-0 items-center justify-center gap-3 rounded-2xl bg-[#4D642B] px-7 text-sm font-black text-[#F9F7F2] shadow-[0_12px_30px_-10px_rgba(77,100,43,.5)] transition hover:-translate-y-1 hover:bg-[#3F5322]">
                Start collaborating <ArrowRight size={18} className="transition group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-[#DDD5C5] bg-[#EFEAE0]">
        <div className="mx-auto flex max-w-[1380px] flex-col gap-3 px-5 py-7 text-xs text-[#68705E] sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
          <Logo size="sm" />
          <span>Made for people who love to build things together.</span>
          <span className="font-mono tracking-wide">© {new Date().getFullYear()} SYNC HUB</span>
        </div>
      </footer>
    </div>
  );
};

export default Home;