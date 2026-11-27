import { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";
import Logo from "../components/Logo";
import ConfirmModal from "../components/ConfirmModal";

const LANGUAGE_LABELS = { javascript: "JavaScript", python: "Python", java: "Java", cpp: "C++" };
const languageLabel = (value) => LANGUAGE_LABELS[value] || value || "JavaScript";

const LanguageSelect = ({ id, value, onChange, focus }) => (
  <select
    id={id}
    value={value}
    onChange={(e) => onChange(e.target.value)}
    className={`h-11 w-full rounded-xl border border-[#CFC6B4] bg-[#F6F3EC] px-3 text-sm text-[#23291E] outline-none ${focus}`}
  >
    <option value="javascript">JavaScript</option>
    <option value="python">Python</option>
    <option value="java">Java</option>
    <option value="cpp">C++</option>
  </select>
);

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [roomName, setRoomName] = useState("");
  const [roomLanguage, setRoomLanguage] = useState("javascript");
  const [roomId, setRoomId] = useState("");
  const [snippetName, setSnippetName] = useState("");
  const [snippetLanguage, setSnippetLanguage] = useState("javascript");
  const [createdRooms, setCreatedRooms] = useState([]);
  const [joinedRooms, setJoinedRooms] = useState([]);
  const [snippets, setSnippets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(true);
  const [activeView, setActiveView] = useState("all");
  const [search, setSearch] = useState("");
  const [mobileNav, setMobileNav] = useState(false);

  // { type: "deleteRoom" | "leaveRoom" | "deleteSnippet", item }
  const [confirm, setConfirm] = useState(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  const fetchDashboardData = useCallback(async () => {
    setDataLoading(true);
    try {
      const [roomResponse, snippetResponse] = await Promise.all([
        API.get("/rooms/my-rooms"),
        API.get("/projects"),
      ]);
      setCreatedRooms(roomResponse.data.created || []);
      setJoinedRooms(roomResponse.data.joined || []);
      setSnippets(snippetResponse.data.projects || []);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load dashboard data");
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchDashboardData();
  }, [fetchDashboardData]);

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await API.post("/rooms", { name: roomName, language: roomLanguage });
      navigate(`/editor/${response.data.room.roomId}`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create room");
    } finally {
      setLoading(false);
    }
  };

  const handleJoinRoom = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await API.post("/rooms/join", { roomId: roomId.trim() });
      navigate(`/editor/${response.data.room.roomId}`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to join room");
    } finally {
      setLoading(false);
    }
  };

  // The chosen language travels in the URL, so the editor opens in that language
  const handleCreateSnippet = (e) => {
    e.preventDefault();
    const name = snippetName.trim();
    if (!name) {
      toast.error("Please enter a snippet name.");
      return;
    }
    navigate(
      `/editor/new?type=project&draft=1&language=${encodeURIComponent(snippetLanguage)}&name=${encodeURIComponent(name)}`,
      { state: { projectName: name, projectLanguage: snippetLanguage } }
    );
  };

  const runConfirmed = async () => {
    if (!confirm) return;
    const { type, item } = confirm;
    setConfirmBusy(true);
    try {
      if (type === "deleteRoom") {
        await API.delete(`/rooms/${item.roomId}`);
        setCreatedRooms((prev) => prev.filter((r) => r.roomId !== item.roomId));
        toast.success("Room deleted for everyone.");
      } else if (type === "leaveRoom") {
        await API.post(`/rooms/${item.roomId}/leave`);
        setJoinedRooms((prev) => prev.filter((r) => r.roomId !== item.roomId));
        toast.success("You left the room.");
      } else if (type === "deleteSnippet") {
        await API.delete(`/projects/${item._id}`);
        setSnippets((prev) => prev.filter((s) => s._id !== item._id));
        toast.success("Snippet deleted.");
      }
      setConfirm(null);
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong. Please try again.");
    } finally {
      setConfirmBusy(false);
    }
  };

  const handleCopyRoomId = async (id) => {
    try {
      await navigator.clipboard.writeText(id);
      toast.success("Room ID copied to clipboard.");
    } catch {
      toast.error("Could not copy automatically. Please select and copy the room ID.");
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const query = search.toLowerCase();
  const filteredCreated = useMemo(
    () => createdRooms.filter((r) => `${r.name} ${r.roomId} ${r.language || ""}`.toLowerCase().includes(query)),
    [createdRooms, query]
  );
  const filteredJoined = useMemo(
    () => joinedRooms.filter((r) => `${r.name} ${r.roomId} ${r.language || ""} ${r.ownerName || ""}`.toLowerCase().includes(query)),
    [joinedRooms, query]
  );
  const filteredSnippets = useMemo(
    () => snippets.filter((x) => `${x.name} ${x.language || ""}`.toLowerCase().includes(query)),
    [snippets, query]
  );

  const showRooms = activeView === "all" || activeView === "rooms";
  const showSnippets = activeView === "all" || activeView === "snippets";
  const totalRooms = createdRooms.length + joinedRooms.length;

  const navItems = [
    { id: "all", label: "Overview", icon: "◫" },
    { id: "rooms", label: "Rooms", icon: "◎", count: totalRooms },
    { id: "snippets", label: "Snippets", icon: "▤", count: snippets.length },
  ];

  const closeMobileNav = () => setMobileNav(false);
  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    closeMobileNav();
  };

  const emptyBox = (icon, title, text) => (
    <div className="rounded-2xl border border-dashed border-[#CFC5B2] bg-[#FAF8F4] px-5 py-10 text-center">
      <div className="text-2xl text-[#8A9280]">{icon}</div>
      <p className="mt-2 text-sm font-semibold text-[#23291E]">{title}</p>
      <p className="mt-1 text-xs text-[#68705E]">{text}</p>
    </div>
  );

  const roomCard = (room, { owned }) => (
    <article
      key={room._id}
      className="group rounded-2xl border border-[#D4CCB9] bg-[#FAF8F4] p-5 transition duration-200 hover:-translate-y-0.5 hover:border-[#4D642B]/45 hover:bg-[#F3EFE6]"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#4D642B]/12 text-xl text-[#3F5322]">◎</span>
        <span className="rounded-full border border-[#4D642B]/25 bg-[#4D642B]/10 px-2.5 py-1 text-[9px] font-bold tracking-wider text-[#3F5322]">
          {owned ? "OWNER" : "JOINED"}
        </span>
      </div>
      <h4 className="mt-4 truncate text-lg font-bold text-[#23291E]">{room.name}</h4>
      <p className="mt-1 text-xs text-[#68705E]">{owned ? "Invite teammates to collaborate" : `Created by ${room.ownerName || "Unknown"}`}</p>
      <p className="mb-2 mt-4 text-[10px] font-bold uppercase tracking-wider text-[#7A8270]">Room ID</p>
      <div className="flex min-w-0 items-center justify-between gap-2 rounded-xl border border-[#DDD5C5] bg-[#F6F3EC] px-3 py-2.5">
        <span className="truncate font-mono text-xs text-[#3F5322]">{room.roomId}</span>
        <button
          onClick={() => handleCopyRoomId(room.roomId)}
          className="shrink-0 rounded-lg px-2 py-1 text-[11px] font-semibold text-[#5C6652] transition hover:bg-[#E5DEC9] hover:text-[#23291E]"
        >
          Copy
        </button>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <span className="rounded-full bg-[#EFEAE0] px-3 py-1.5 text-[11px] font-medium text-[#3A4232]">{languageLabel(room.language)}</span>
        <span className="rounded-full bg-[#EFEAE0] px-3 py-1.5 text-[11px] font-medium text-[#3A4232]">{room.collaborators?.length || 0} members</span>
      </div>
      <div className="mt-5 flex gap-2 border-t border-[#E3DCCD] pt-4">
        <button
          onClick={() => navigate(`/editor/${room.roomId}`)}
          className="flex-1 rounded-xl bg-[#4D642B] py-2.5 text-xs font-bold text-[#F9F7F2] transition hover:bg-[#3F5322]"
        >
          Open room →
        </button>
        <button
          onClick={() => setConfirm({ type: owned ? "deleteRoom" : "leaveRoom", item: room })}
          className="rounded-xl border border-rose-600/20 bg-rose-500/[0.06] px-3 py-2.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-500/15"
        >
          {owned ? "Delete" : "Leave"}
        </button>
      </div>
    </article>
  );

  const confirmConfig = {
    deleteRoom: {
      title: "Delete this room?",
      message: `"${confirm?.item?.name}" will be deleted for everyone. Anyone inside is sent back to their dashboard. This cannot be undone.`,
      label: "Delete room",
    },
    leaveRoom: {
      title: "Leave this room?",
      message: `You will lose access to "${confirm?.item?.name}" until someone shares the room ID with you again.`,
      label: "Leave room",
    },
    deleteSnippet: {
      title: "Delete this snippet?",
      message: `"${confirm?.item?.name}" will be permanently deleted.`,
      label: "Delete snippet",
    },
  }[confirm?.type] || {};

  return (
    <div className="min-h-screen bg-[#F6F3EC] text-[#23291E]">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-[28%] h-96 w-96 rounded-full bg-[#4D642B]/[0.07] blur-3xl" />
        <div className="absolute right-0 top-[38%] h-80 w-80 rounded-full bg-[#7A8F4E]/[0.08] blur-3xl" />
      </div>

      {mobileNav && (
        <button aria-label="Close navigation overlay" onClick={closeMobileNav} className="fixed inset-0 z-40 bg-[#23291E]/40 backdrop-blur-xs lg:hidden" />
      )}

      <aside className={`fixed inset-y-0 left-0 z-50 flex w-[272px] flex-col overflow-y-auto border-r border-[#DDD5C5] bg-[#EFEAE0] px-5 py-6 transition-transform duration-300 lg:translate-x-0 ${mobileNav ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center justify-between">
          <Logo onClick={(e) => { e.preventDefault(); setActiveView("all"); closeMobileNav(); }} />
          <button onClick={closeMobileNav} className="rounded-lg p-2 text-[#5C6652] hover:bg-[#E3DCCD] lg:hidden" aria-label="Close menu">✕</button>
        </div>

        <div className="mt-9 rounded-2xl border border-[#D4CCB9] bg-[#FAF8F4] p-3">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#4D642B]/15 font-bold text-[#3F5322]">⌘</div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[#23291E]">My workspace</p>
              <p className="mt-0.5 truncate text-xs text-[#68705E]">{user?.name || "Developer"}</p>
            </div>
            <span className="ml-auto h-2 w-2 rounded-full bg-emerald-600" />
          </div>
        </div>

        <p className="mb-3 mt-9 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#7A8270]">Workspace</p>
        <nav className="space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => { setActiveView(item.id); closeMobileNav(); }}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                activeView === item.id
                  ? "bg-[#4D642B] text-[#F9F7F2] shadow-xs"
                  : "text-[#5C6652] hover:bg-[#E3DCCD] hover:text-[#23291E]"
              }`}
            >
              <span className="w-5 text-center text-lg">{item.icon}</span>
              <span>{item.label}</span>
              {item.count !== undefined && (
                <span className={`ml-auto rounded-lg px-2 py-0.5 text-xs ${
                  activeView === item.id ? "bg-white/15 text-[#F9F7F2]" : "bg-[#DDD5C5] text-[#4A5440]"
                }`}>
                  {item.count}
                </span>
              )}
            </button>
          ))}
        </nav>

        <p className="mb-3 mt-9 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#7A8270]">Quick actions</p>
        <div className="space-y-1">
          <button onClick={() => scrollTo("create-room")} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-[#5C6652] transition hover:bg-[#E3DCCD] hover:text-[#23291E]"><span className="w-5 text-center text-lg text-[#4D642B]">＋</span>Create a room</button>
          <button onClick={() => scrollTo("join-room")} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-[#5C6652] transition hover:bg-[#E3DCCD] hover:text-[#23291E]"><span className="w-5 text-center text-lg text-[#5C7A33]">↗</span>Join a room</button>
          <button onClick={() => scrollTo("create-snippet")} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-[#5C6652] transition hover:bg-[#E3DCCD] hover:text-[#23291E]"><span className="w-5 text-center text-lg text-[#6E7F47]">⌘</span>New snippet</button>
        </div>

        <div className="mt-auto pt-8">
          <div className="rounded-2xl border border-[#4D642B]/20 bg-[#FAF8F4] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#3F5322]"><span className="h-2 w-2 rounded-full bg-emerald-600" /> Workspace active</div>
            <p className="mt-2 text-xs leading-5 text-[#68705E]">Your coding rooms and saved snippets, all in one place.</p>
          </div>
          <button onClick={handleLogout} className="mt-4 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-[#5C6652] transition hover:bg-rose-500/10 hover:text-rose-700"><span className="w-5 text-center">↪</span>Log out</button>
        </div>
      </aside>

      <div className="relative min-h-screen lg:pl-[272px]">
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-[#DDD5C5] bg-[#F6F3EC]/90 px-4 backdrop-blur-xl sm:px-7 lg:px-10">
          <div className="flex min-w-0 items-center gap-3">
            <button onClick={() => setMobileNav(true)} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#CFC6B4] bg-[#FAF8F4] text-[#23291E] hover:bg-[#EFEAE0] lg:hidden" aria-label="Open navigation">☰</button>
            <div className="hidden items-center gap-2 text-sm text-[#68705E] sm:flex">
              <span>Workspace</span>
              <span className="text-[#9AA190]">/</span>
              <span className="font-medium text-[#23291E]">{activeView === "all" ? "Overview" : activeView === "rooms" ? "Rooms" : "Snippets"}</span>
            </div>
            <span className="text-sm font-semibold sm:hidden">Dashboard</span>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <label className="flex h-10 w-[min(42vw,270px)] items-center gap-2 rounded-xl border border-[#CFC6B4] bg-[#FAF8F4] px-3 text-[#7A8270] transition focus-within:border-[#4D642B]">
              <span className="text-base">⌕</span>
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search workspace..." className="min-w-0 w-full bg-transparent text-xs text-[#23291E] outline-none placeholder:text-[#8A9280] sm:text-sm" aria-label="Search rooms and snippets" />
            </label>
            <div className="hidden h-9 w-9 place-items-center rounded-full border border-[#4D642B]/30 bg-[#4D642B]/15 text-xs font-bold text-[#3F5322] sm:grid">{(user?.name || "D").slice(0, 1).toUpperCase()}</div>
          </div>
        </header>

        <main className="mx-auto max-w-[1440px] px-4 pb-12 pt-7 sm:px-7 sm:pt-9 lg:px-10">
          <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.23em] text-[#4D642B]">SyncHub workspace</p>
              <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#23291E] sm:text-3xl lg:text-[36px]">
                Welcome back, {user?.name?.split(" ")[0] || "Developer"} <span className="inline-block text-[#4D642B]">✦</span>
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-[#68705E] sm:text-[15px]">Your space to think, build, and collaborate. Pick up where you left off.</p>
            </div>
            <button
              onClick={() => scrollTo("create-room")}
              className="inline-flex h-11 items-center justify-center gap-2 self-start rounded-xl bg-[#4D642B] px-5 text-sm font-bold text-[#F9F7F2] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#3F5322] sm:self-auto"
            >
              <span className="text-lg leading-none">＋</span> Create room
            </button>
          </section>

          <section className="relative mt-8 overflow-hidden rounded-[26px] border border-[#4D642B]/25 bg-gradient-to-br from-[#EFEAE0] via-[#E8E1D2] to-[#DFE0CD] p-6 shadow-lg shadow-[#23291E]/[0.06] sm:p-8 lg:p-10">
            <div className="absolute -right-20 -top-28 h-80 w-80 rounded-full border border-[#4D642B]/15" />
            <div className="absolute -right-5 -top-14 h-64 w-64 rounded-full border border-[#4D642B]/10" />
            <div className="absolute -bottom-32 right-[18%] h-72 w-72 rounded-full bg-[#4D642B]/10 blur-3xl" />
            <div className="relative z-10 max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#4D642B]/25 bg-[#FAF8F4]/85 px-3 py-1.5 text-[10px] font-bold tracking-[0.16em] text-[#3F5322]">
                <span className="text-sm">⌘</span> COLLABORATIVE CODING
              </span>
              <h2 className="mt-5 text-3xl font-extrabold leading-[1.12] tracking-tight text-[#23291E] sm:text-4xl lg:text-[46px]">
                One place to <span className="bg-gradient-to-r from-[#4D642B] to-[#6A823B] bg-clip-text italic text-transparent">build together.</span>
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-6 text-[#5C6652] sm:text-base">
                Create a room for live collaboration or save a personal snippet to continue later. Your next great idea starts here.
              </p>
              <div className="mt-7 flex flex-col gap-3 min-[420px]:flex-row">
                <button
                  onClick={() => scrollTo("create-room")}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#4D642B] px-5 text-sm font-bold text-[#F9F7F2] transition hover:bg-[#3F5322]"
                >
                  Create a room <span>→</span>
                </button>
                <button
                  onClick={() => scrollTo("join-room")}
                  className="inline-flex h-11 items-center justify-center rounded-xl border border-[#4D642B]/30 bg-[#FAF8F4]/90 px-5 text-sm font-semibold text-[#23291E] transition hover:bg-[#FAF8F4]"
                >
                  Join with invite code
                </button>
              </div>
            </div>
            <div className="pointer-events-none absolute bottom-0 right-5 top-0 hidden w-[38%] items-center justify-center lg:flex">
              <div className="relative grid h-64 w-64 place-items-center">
                <div className="absolute inset-0 rounded-full border border-[#4D642B]/20" />
                <div className="absolute inset-7 rounded-full border border-[#4D642B]/15" />
                <div className="absolute inset-14 rounded-full border border-[#4D642B]/10" />
                <div className="grid h-24 w-24 place-items-center rounded-[28px] border border-[#4D642B]/30 bg-[#FAF8F4] text-3xl font-bold text-[#4D642B] shadow-md">&lt;/&gt;</div>
                <div className="absolute -right-1 top-10 rounded-xl border border-[#D4CCB9] bg-[#FAF8F4] px-4 py-3 font-mono text-xs text-[#23291E] shadow-md">
                  <span className="font-semibold text-[#4D642B]">const</span> team = <span className="text-[#5C7A33]">"sync"</span>
                </div>
                <div className="absolute -bottom-1 -left-8 rounded-xl border border-[#D4CCB9] bg-[#FAF8F4] px-4 py-3 font-mono text-xs text-[#23291E] shadow-md">
                  <span className="font-semibold text-[#3F5322]">build</span> together<span className="text-[#4D642B]">()</span>
                </div>
              </div>
            </div>
          </section>

          <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#D4CCB9] bg-[#FAF8F4] p-5">
              <div className="flex items-center justify-between"><span className="text-xs font-medium text-[#68705E]">Your rooms</span><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#4D642B]/12 text-lg text-[#3F5322]">◎</span></div>
              <div className="mt-3 text-3xl font-bold tracking-tight text-[#23291E]">{dataLoading ? "—" : totalRooms}</div>
              <p className="mt-1 text-xs text-[#7A8270]">{dataLoading ? "Collaborative spaces" : `${createdRooms.length} created · ${joinedRooms.length} joined`}</p>
            </div>
            <div className="rounded-2xl border border-[#D4CCB9] bg-[#FAF8F4] p-5">
              <div className="flex items-center justify-between"><span className="text-xs font-medium text-[#68705E]">Saved snippets</span><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#5E7835]/12 text-lg text-[#4D642B]">▤</span></div>
              <div className="mt-3 text-3xl font-bold tracking-tight text-[#23291E]">{dataLoading ? "—" : snippets.length}</div>
              <p className="mt-1 text-xs text-[#7A8270]">Personal workspaces</p>
            </div>
            <div className="rounded-2xl border border-[#D4CCB9] bg-[#FAF8F4] p-5">
              <div className="flex items-center justify-between"><span className="text-xs font-medium text-[#68705E]">Total workspaces</span><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#6E7F47]/15 text-lg text-[#3F5322]">✧</span></div>
              <div className="mt-3 text-3xl font-bold tracking-tight text-[#23291E]">{dataLoading ? "—" : totalRooms + snippets.length}</div>
              <p className="mt-1 text-xs text-[#7A8270]">Rooms + snippets</p>
            </div>
          </section>

          <section className="mt-10">
            <div className="mb-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#4D642B]">Get started</p>
              <h2 className="mt-1 text-xl font-bold tracking-tight text-[#23291E] sm:text-2xl">Quick actions</h2>
              <p className="mt-1 text-sm text-[#68705E]">Choose how you want to work today.</p>
            </div>
            <div className="grid gap-4 xl:grid-cols-3">
              <article id="create-room" className="scroll-mt-24 rounded-2xl border border-[#D4CCB9] bg-[#FAF8F4] p-5 transition hover:border-[#4D642B]/45 sm:p-6">
                <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-[#4D642B]/12 text-xl text-[#3F5322]">◎</span><div><h3 className="font-bold text-[#23291E]">Create a room</h3><p className="text-xs text-[#68705E]">Code together in real time</p></div></div>
                <form onSubmit={handleCreateRoom} className="mt-5 space-y-3">
                  <label className="block text-xs font-medium text-[#3A4232]" htmlFor="roomName">Room name</label>
                  <input id="roomName" type="text" value={roomName} onChange={(e) => setRoomName(e.target.value)} placeholder="e.g. Website redesign" maxLength={60} required className="h-11 w-full rounded-xl border border-[#CFC6B4] bg-[#F6F3EC] px-3 text-sm text-[#23291E] outline-none transition placeholder:text-[#8A9280] focus:border-[#4D642B] focus:ring-2 focus:ring-[#4D642B]/15" />
                  <label className="block text-xs font-medium text-[#3A4232]" htmlFor="roomLanguage">Language</label>
                  <LanguageSelect id="roomLanguage" value={roomLanguage} onChange={setRoomLanguage} focus="focus:border-[#4D642B]" />
                  <button type="submit" disabled={loading} className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#4D642B] text-sm font-bold text-[#F9F7F2] transition hover:bg-[#3F5322] disabled:cursor-not-allowed disabled:opacity-50">{loading ? "Please wait..." : "Create room"} <span>→</span></button>
                </form>
              </article>

              <article id="join-room" className="scroll-mt-24 rounded-2xl border border-[#D4CCB9] bg-[#FAF8F4] p-5 transition hover:border-[#4D642B]/45 sm:p-6">
                <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-[#5E7835]/12 text-xl text-[#4D642B]">↗</span><div><h3 className="font-bold text-[#23291E]">Join a room</h3><p className="text-xs text-[#68705E]">Enter your teammate's invite ID</p></div></div>
                <form onSubmit={handleJoinRoom} className="mt-5 space-y-3">
                  <label className="block text-xs font-medium text-[#3A4232]" htmlFor="roomId">Room invite ID</label>
                  <input id="roomId" type="text" value={roomId} onChange={(e) => setRoomId(e.target.value)} placeholder="SYNC-1A2B3C4D" required className="h-11 w-full rounded-xl border border-[#CFC6B4] bg-[#F6F3EC] px-3 font-mono text-sm text-[#23291E] uppercase outline-none transition placeholder:text-[#8A9280] focus:border-[#4D642B] focus:ring-2 focus:ring-[#4D642B]/15" />
                  <button type="submit" disabled={loading} className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#4D642B]/35 bg-[#4D642B]/12 text-sm font-bold text-[#3F5322] transition hover:bg-[#4D642B]/20 disabled:cursor-not-allowed disabled:opacity-50">{loading ? "Please wait..." : "Join room"} <span>→</span></button>
                </form>
              </article>

              <article id="create-snippet" className="scroll-mt-24 rounded-2xl border border-[#D4CCB9] bg-[#FAF8F4] p-5 transition hover:border-[#4D642B]/45 sm:p-6">
                <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-[#6E7F47]/15 text-xl text-[#3F5322]">⌘</span><div><h3 className="font-bold text-[#23291E]">Create a snippet</h3><p className="text-xs text-[#68705E]">Start a personal coding draft</p></div></div>
                <form onSubmit={handleCreateSnippet} className="mt-5 space-y-3">
                  <label className="block text-xs font-medium text-[#3A4232]" htmlFor="snippetName">Snippet name</label>
                  <input id="snippetName" type="text" value={snippetName} onChange={(e) => setSnippetName(e.target.value)} placeholder="e.g. Binary search" maxLength={100} required className="h-11 w-full rounded-xl border border-[#CFC6B4] bg-[#F6F3EC] px-3 text-sm text-[#23291E] outline-none transition placeholder:text-[#8A9280] focus:border-[#4D642B] focus:ring-2 focus:ring-[#4D642B]/15" />
                  <label className="block text-xs font-medium text-[#3A4232]" htmlFor="snippetLanguage">Language</label>
                  <LanguageSelect id="snippetLanguage" value={snippetLanguage} onChange={setSnippetLanguage} focus="focus:border-[#4D642B]" />
                  <button type="submit" className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#3F5322] text-sm font-bold text-[#F9F7F2] transition hover:bg-[#31421A]">Create snippet <span>→</span></button>
                </form>
              </article>
            </div>
          </section>

          <section className="mt-11">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#4D642B]">Your work</p>
                <h2 className="mt-1 text-xl font-bold tracking-tight text-[#23291E] sm:text-2xl">Workspace items</h2>
                <p className="mt-1 text-sm text-[#68705E]">Jump back into a room or continue a saved snippet.</p>
              </div>
              <div className="flex flex-wrap gap-1 rounded-xl border border-[#D4CCB9] bg-[#FAF8F4] p-1">
                {[["all", "All work"], ["rooms", "Rooms"], ["snippets", "Snippets"]].map(([id, label]) => (
                  <button
                    key={id}
                    onClick={() => setActiveView(id)}
                    className={`rounded-lg px-3 py-2 text-xs font-semibold transition sm:px-4 ${
                      activeView === id ? "bg-[#4D642B] text-[#F9F7F2]" : "text-[#68705E] hover:text-[#23291E]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {dataLoading ? (
              <div className="mt-6 grid gap-4 md:grid-cols-2"><div className="h-48 animate-pulse rounded-2xl bg-[#E3DCCD]" /><div className="h-48 animate-pulse rounded-2xl bg-[#E3DCCD]" /></div>
            ) : (
              <div className="mt-6 space-y-9">
                {showRooms && (
                  <>
                    <section aria-label="Rooms I created">
                      <div className="mb-4 flex items-center justify-between">
                        <h3 className="text-sm font-bold text-[#23291E]">Rooms I created</h3>
                        <span className="rounded-full border border-[#4D642B]/25 bg-[#4D642B]/10 px-3 py-1 text-[11px] font-semibold text-[#3F5322]">{filteredCreated.length} rooms</span>
                      </div>
                      {filteredCreated.length === 0
                        ? emptyBox("◎", search ? "No matching rooms" : "No rooms created yet", search ? "Try another search term." : "Create your first room to start collaborating.")
                        : <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">{filteredCreated.map((room) => roomCard(room, { owned: true }))}</div>}
                    </section>

                    <section aria-label="Joined rooms">
                      <div className="mb-4 flex items-center justify-between">
                        <h3 className="text-sm font-bold text-[#23291E]">Joined rooms</h3>
                        <span className="rounded-full border border-[#5E7835]/25 bg-[#5E7835]/10 px-3 py-1 text-[11px] font-semibold text-[#4D642B]">{filteredJoined.length} rooms</span>
                      </div>
                      {filteredJoined.length === 0
                        ? emptyBox("↗", search ? "No matching rooms" : "You haven't joined any rooms", search ? "Try another search term." : "Ask a teammate for their invite ID and join with it above.")
                        : <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">{filteredJoined.map((room) => roomCard(room, { owned: false }))}</div>}
                    </section>
                  </>
                )}

                {showSnippets && (
                  <section aria-label="My snippets">
                    <div className="mb-4 flex items-center justify-between">
                      <h3 className="text-sm font-bold text-[#23291E]">My snippets</h3>
                      <span className="rounded-full border border-[#6E7F47]/25 bg-[#6E7F47]/12 px-3 py-1 text-[11px] font-semibold text-[#3F5322]">{filteredSnippets.length} snippets</span>
                    </div>
                    {filteredSnippets.length === 0 ? (
                      emptyBox("▤", search ? "No matching snippets" : "No saved snippets yet", search ? "Try another search term." : "Create a snippet or save one from a room.")
                    ) : (
                      <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
                        {filteredSnippets.map((snippet) => (
                          <article
                            key={snippet._id}
                            className="group rounded-2xl border border-[#D4CCB9] bg-[#FAF8F4] p-5 transition duration-200 hover:-translate-y-0.5 hover:border-[#4D642B]/45 hover:bg-[#F3EFE6]"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#5E7835]/12 text-xl text-[#4D642B]">▤</span>
                              <span className="rounded-full border border-[#4D642B]/25 bg-[#4D642B]/10 px-2.5 py-1 text-[9px] font-bold tracking-wider text-[#3F5322]">
                                {snippet.sourceRoom ? "FROM ROOM" : "SNIPPET"}
                              </span>
                            </div>
                            <h4 className="mt-4 truncate text-lg font-bold text-[#23291E]">{snippet.name}</h4>
                            <p className="mt-1 text-xs text-[#68705E]">{snippet.sourceRoom ? "Saved from a collaborative room" : "Your independent coding workspace"}</p>
                            <div className="mt-4 flex flex-wrap gap-2">
                              <span className="rounded-full bg-[#EFEAE0] px-3 py-1.5 text-[11px] font-medium text-[#3A4232]">{languageLabel(snippet.language)}</span>
                            </div>
                            <p className="mt-4 text-[11px] text-[#7A8270]">
                              Updated {snippet.updatedAt && !Number.isNaN(new Date(snippet.updatedAt).getTime()) ? new Date(snippet.updatedAt).toLocaleString() : "recently"}
                            </p>
                            <div className="mt-5 flex gap-2 border-t border-[#E3DCCD] pt-4">
                              <button
                                onClick={() => navigate(`/editor/${snippet._id}?type=project`)}
                                className="flex-1 rounded-xl bg-[#4D642B] py-2.5 text-xs font-bold text-[#F9F7F2] transition hover:bg-[#3F5322]"
                              >
                                Open snippet →
                              </button>
                              <button
                                onClick={() => setConfirm({ type: "deleteSnippet", item: snippet })}
                                className="rounded-xl border border-rose-600/20 bg-rose-500/[0.06] px-3 py-2.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-500/15"
                              >
                                Delete
                              </button>
                            </div>
                          </article>
                        ))}
                      </div>
                    )}
                  </section>
                )}
              </div>
            )}
          </section>

          <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-[#DDD5C5] pt-6 text-center sm:flex-row sm:text-left">
            <p className="text-[11px] text-[#7A8270]">© {new Date().getFullYear()} SyncHub. Built for collaborative coding.</p>
            <button
              onClick={fetchDashboardData}
              disabled={dataLoading}
              className="rounded-xl border border-[#CFC6B4] bg-[#FAF8F4] px-4 py-2 text-xs font-semibold text-[#3A4232] transition hover:border-[#4D642B]/50 hover:text-[#23291E] disabled:opacity-50"
            >
              {dataLoading ? "Refreshing..." : "↻ Refresh dashboard"}
            </button>
          </div>
        </main>
      </div>

      <ConfirmModal
        open={!!confirm}
        title={confirmConfig.title}
        message={confirmConfig.message}
        confirmLabel={confirmConfig.label}
        danger
        busy={confirmBusy}
        onConfirm={runConfirmed}
        onCancel={() => setConfirm(null)}
      />
    </div>
  );
};

export default Dashboard;