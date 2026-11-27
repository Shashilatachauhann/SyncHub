import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useNavigate, useSearchParams, useLocation } from "react-router-dom";
import MonacoEditor from "@monaco-editor/react";
import toast from "react-hot-toast";
import {
  Code2,
  Copy,
  DoorOpen,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Play,
  Save,
  Share2,
  Terminal,
  Trash2,
  Users,
} from "lucide-react";

import API from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import useRoomSocket from "../../hooks/useRoomSocket";
import useMediaQuery from "../../hooks/useMediaQuery";
import { isSoundEnabled, setSoundEnabled, setDocumentTitle, playNotificationSound } from "../../utils/notify";

import EditorHeader from "../../components/editor/EditorHeader";
import ChatPanel from "../../components/editor/ChatPanel";
import ConsolePanel from "../../components/editor/ConsolePanel";
import CollaboratorsList from "../../components/editor/CollaboratorsList";
import ConfirmModal from "../../components/ConfirmModal";
import PromptModal from "../../components/PromptModal";

const LANGUAGES = [
  { value: "javascript", label: "JavaScript", ext: "js" },
  { value: "python", label: "Python", ext: "py" },
  { value: "java", label: "Java", ext: "java" },
  { value: "cpp", label: "C++", ext: "cpp" },
];
const isLanguage = (value) => LANGUAGES.some((l) => l.value === value);
const DEFAULT_TITLE = "SyncHub — Code together, in real time";

const CodeEditor = () => {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { user, logout } = useAuth();

  const myId = String(user?.id || user?._id || "");
  const isDesktop = useMediaQuery("(min-width: 1024px)");

  // "project" is the internal name of a personal snippet (kept in the URL so old links work)
  const isSnippetMode = searchParams.get("type") === "project";
  const isDraft = isSnippetMode && searchParams.get("draft") === "1";
  const isRoom = !isSnippetMode;

  // Draft details come from the URL (survives refresh); router state is a fallback
  const draftName = (location.state?.projectName || searchParams.get("name") || "").trim();
  const draftLanguageParam = location.state?.projectLanguage || searchParams.get("language");

  const [code, setCode] = useState(isRoom ? "// Welcome to SyncHub 🚀" : "");
  const [language, setLanguage] = useState(isLanguage(draftLanguageParam) ? draftLanguageParam : "javascript");
  const [snippetName, setSnippetName] = useState("");
  const [snippetReady, setSnippetReady] = useState(false);
  const [snippetError, setSnippetError] = useState("");
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  const [customInput, setCustomInput] = useState("");
  const [output, setOutput] = useState("");
  const [executionError, setExecutionError] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [executionMeta, setExecutionMeta] = useState(null);

  const [sideTab, setSideTab] = useState("chat"); // desktop side panel
  const [mobileTab, setMobileTab] = useState("code"); // phone / tablet bottom bar
  const [unread, setUnread] = useState(0);
  const [soundOn, setSoundOn] = useState(isSoundEnabled);

  // null | "discard" | "saveSnippet" | "saveAll" | "leave" | "delete"
  const [modal, setModal] = useState(null);
  const [modalBusy, setModalBusy] = useState(false);

  const editorRef = useRef(null);
  const monacoRef = useRef(null);
  const isRemoteRef = useRef(false);
  const leavingRef = useRef(false);
  const chatVisibleRef = useRef(false);

  // ---------- remote code: edit only the changed part so cursors don't jump ----------
  const applyRemoteCode = useCallback((newCode) => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    const model = editor?.getModel?.();

    if (!editor || !monaco || !model) {
      setCode(newCode);
      return;
    }

    const current = model.getValue();
    if (current === newCode) return;

    let start = 0;
    const minLen = Math.min(current.length, newCode.length);
    while (start < minLen && current[start] === newCode[start]) start++;

    let endCurrent = current.length;
    let endNew = newCode.length;
    while (endCurrent > start && endNew > start && current[endCurrent - 1] === newCode[endNew - 1]) {
      endCurrent--;
      endNew--;
    }

    const from = model.getPositionAt(start);
    const to = model.getPositionAt(endCurrent);

    isRemoteRef.current = true;
    try {
      model.applyEdits([
        {
          range: new monaco.Range(from.lineNumber, from.column, to.lineNumber, to.column),
          text: newCode.slice(start, endNew),
        },
      ]);
    } finally {
      isRemoteRef.current = false;
    }
    setCode(newCode);
  }, []);

  // ---------- unread chat handling ----------
  const handleIncomingMessage = useCallback(
    (msg) => {
      if (String(msg.sender) === myId) return;

      const seen = chatVisibleRef.current && !document.hidden;
      if (seen) return;

      setUnread((n) => n + 1);
      if (!chatVisibleRef.current) {
        const preview = msg.message.length > 60 ? `${msg.message.slice(0, 60)}…` : msg.message;
        toast(`${msg.senderName}: ${preview}`, { icon: "💬", id: "chat-toast" });
      }
      if (isSoundEnabled()) playNotificationSound();
    },
    [myId]
  );

  const leaveToDashboard = useCallback(() => navigate("/dashboard", { replace: true }), [navigate]);

  const socket = useRoomSocket({
    roomId,
    enabled: isRoom,
    handlers: {
      onJoined: (data) => {
        setCode(data.code ?? "");
        if (isLanguage(data.language)) setLanguage(data.language);
      },
      onRemoteCode: applyRemoteCode,
      onLanguage: (lang, by) => {
        if (!isLanguage(lang)) return;
        setLanguage(lang);
        setOutput("");
        setExecutionError("");
        setExecutionMeta(null);
        if (by?.name) toast(`${by.name} switched the language to ${LANGUAGES.find((l) => l.value === lang).label}`);
      },
      onUserJoined: (u) => u?.name && toast(`${u.name} joined the room`, { icon: "👋" }),
      onMessage: handleIncomingMessage,
      onRoomDeleted: () => {
        if (leavingRef.current) return;
        leavingRef.current = true;
        toast.error("This room was deleted by its owner.");
        leaveToDashboard();
      },
      onKicked: () => {
        if (leavingRef.current) return;
        leavingRef.current = true;
        toast("You were removed from this room.");
        leaveToDashboard();
      },
    },
  });

  const roomReady = isRoom ? socket.roomReady : snippetReady;
  const isOwner = isRoom && !!socket.roomInfo.ownerId && socket.roomInfo.ownerId === myId;
  const roomTitle = socket.roomInfo.name || roomId;
  const error = isRoom ? socket.error : snippetError;

  // ---------- load a personal snippet ----------
  useEffect(() => {
    if (!isSnippetMode) return;
    let cancelled = false;

    const load = async () => {
      setSnippetReady(false);
      setSnippetError("");

      if (isDraft) {
        setCode("");
        setLanguage(isLanguage(draftLanguageParam) ? draftLanguageParam : "javascript");
        setSnippetName(draftName || "Untitled Snippet");
        setIsDirty(false);
        setSnippetReady(true);
        return;
      }

      try {
        const response = await API.get(`/projects/${roomId}`);
        if (cancelled) return;
        const snippet = response.data.project || response.data;
        setCode(snippet.code || "");
        setLanguage(isLanguage(snippet.language) ? snippet.language : "javascript");
        setSnippetName(snippet.name || "Untitled Snippet");
        setIsDirty(false);
        setSnippetReady(true);
      } catch (err) {
        if (!cancelled) setSnippetError(err.response?.data?.message || "Unable to load this snippet.");
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [roomId, isSnippetMode, isDraft, draftName, draftLanguageParam]);

  // warn before closing the tab with unsaved snippet changes
  useEffect(() => {
    if (!(isSnippetMode && (isDraft || isDirty))) return;
    const handler = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isSnippetMode, isDraft, isDirty]);

  // ---------- unread badge + tab title ----------
  const chatVisible = isRoom && (isDesktop ? sideTab === "chat" : mobileTab === "chat");

  useEffect(() => {
    chatVisibleRef.current = chatVisible;
  }, [chatVisible]);

  // Opening the chat clears the unread badge (done in the click handlers, not in an effect)
  const selectSideTab = (tab) => {
    setSideTab(tab);
    if (tab === "chat" && !document.hidden) setUnread(0);
  };
  const selectMobileTab = (tab) => {
    setMobileTab(tab);
    if (tab === "chat" && !document.hidden) setUnread(0);
  };

  useEffect(() => {
    const onVisibility = () => {
      if (!document.hidden && chatVisibleRef.current) setUnread(0);
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const baseTitle = isRoom ? `${roomTitle} — SyncHub` : `${snippetName || "Snippet"} — SyncHub`;
  useEffect(() => {
    setDocumentTitle(baseTitle, unread);
  }, [baseTitle, unread]);
  useEffect(() => () => {
    document.title = DEFAULT_TITLE;
  }, []);

  // ---------- handlers ----------
  const handleCodeChange = (value) => {
    if (isRemoteRef.current) return;
    const updated = value ?? "";
    setCode(updated);
    if (isSnippetMode) setIsDirty(true);
    else socket.sendCode(updated);
  };

  const handleLanguageChange = (e) => {
    const next = e.target.value;
    setLanguage(next);
    setOutput("");
    setExecutionError("");
    setExecutionMeta(null);
    if (isSnippetMode) setIsDirty(true);
    else socket.sendLanguage(next);
  };

  const handleDashboard = () => {
    if (isSnippetMode && (isDraft || isDirty)) {
      setModal("discard");
      return;
    }
    navigate("/dashboard");
  };

  const handleLogout = () => {
    leavingRef.current = true;
    logout();
    navigate("/");
  };

  const handleCopyRoomId = async () => {
    try {
      await navigator.clipboard.writeText(roomId);
      setCopied(true);
      toast.success("Room ID copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Unable to copy Room ID");
    }
  };

  const handleSaveSnippet = async () => {
    setIsSaving(true);
    try {
      if (isDraft) {
        const response = await API.post("/projects", { name: snippetName.trim(), language, code });
        const saved = response.data.project || response.data;
        const id = saved._id || saved.id;
        if (!id) throw new Error("Snippet ID was not returned.");
        setIsDirty(false);
        toast.success("Snippet saved");
        navigate(`/editor/${id}?type=project`, { replace: true });
      } else {
        await API.put(`/projects/${roomId}`, { name: snippetName, language, code });
        setIsDirty(false);
        toast.success("Snippet updated");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "Unable to save snippet.");
    } finally {
      setIsSaving(false);
    }
  };

  // Room: save a private copy; you stay in the room
  const handleSaveToMySnippets = async (name) => {
    setModalBusy(true);
    try {
      await API.post("/projects", { name, language, code });
      toast.success("Saved to your snippets");
      setModal(null);
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to save snippet.");
    } finally {
      setModalBusy(false);
    }
  };

  // Room: put the room's code into every member's snippets
  const handleSaveForEveryone = async () => {
    setModalBusy(true);
    try {
      const response = await API.post(`/rooms/${roomId}/save`);
      toast.success(response.data.message || "Saved for everyone");
      setModal(null);
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to save for everyone.");
    } finally {
      setModalBusy(false);
    }
  };

  const handleLeaveRoom = async () => {
    setModalBusy(true);
    leavingRef.current = true;
    try {
      await API.post(`/rooms/${roomId}/leave`);
      toast.success("You left the room");
      leaveToDashboard();
    } catch (err) {
      leavingRef.current = false;
      toast.error(err.response?.data?.message || "Unable to leave the room.");
      setModalBusy(false);
      setModal(null);
    }
  };

  const handleDeleteRoom = async () => {
    setModalBusy(true);
    leavingRef.current = true;
    try {
      await API.delete(`/rooms/${roomId}`);
      toast.success("Room deleted");
      leaveToDashboard();
    } catch (err) {
      leavingRef.current = false;
      toast.error(err.response?.data?.message || "Unable to delete the room.");
      setModalBusy(false);
      setModal(null);
    }
  };

  const handleRunCode = async () => {
    if (!code.trim()) {
      toast.error("Please write some code first.");
      return;
    }
    if (!roomReady) {
      toast.error("Please wait until the editor is ready.");
      return;
    }

    if (!isDesktop) setMobileTab("console"); // show the output right away on phones

    setIsRunning(true);
    setOutput("");
    setExecutionError("");
    setExecutionMeta(null);

    try {
      const response = await API.post("/code/run", { code, language, input: customInput });
      const result = response.data;
      setOutput(result.output || "");
      setExecutionError(result.error || "");
      setExecutionMeta({
        status: result.status,
        exitCode: result.exitCode,
        executionTime: result.executionTime,
        memory: result.memory,
      });
    } catch (err) {
      setExecutionError(err.response?.data?.message || "Code execution failed. Please try again.");
    } finally {
      setIsRunning(false);
    }
  };

  const clearConsole = () => {
    setOutput("");
    setExecutionError("");
    setExecutionMeta(null);
  };

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setSoundEnabled(next);
    toast(next ? "Message sound on" : "Message sound off", { icon: next ? "🔔" : "🔕", id: "sound-toast" });
  };

  // ---------- derived ----------
  const lang = LANGUAGES.find((l) => l.value === language) || LANGUAGES[0];
  const lineCount = code.split("\n").length;
  const statusOk = isSnippetMode ? true : socket.connected && roomReady;
  const statusLabel = isSnippetMode
    ? isDraft ? "Draft snippet" : "Saved snippet"
    : roomReady ? "Live connection" : socket.connected ? "Joining room..." : "Reconnecting";

  const menuItems = [
    { key: "dashboard", label: "Dashboard", icon: LayoutDashboard, onClick: handleDashboard, hidden: isDesktop },
    { key: "copy", label: copied ? "Copied!" : "Copy Room ID", icon: Copy, onClick: handleCopyRoomId, hidden: isDesktop || !isRoom },
    { key: "mine", label: "Save to my snippets", icon: Save, onClick: () => setModal("saveSnippet"), hidden: isDesktop || !isRoom || !roomReady },
    { key: "leave", label: "Leave room", icon: DoorOpen, onClick: () => setModal("leave"), hidden: !isRoom || isOwner, danger: true },
    { key: "delete", label: "Delete room", icon: Trash2, onClick: () => setModal("delete"), hidden: !isRoom || !isOwner, danger: true },
    { key: "logout", label: "Logout", icon: LogOut, onClick: handleLogout },
  ];

  // ---------- pieces ----------
  const monacoOptions = {
    fontSize: isDesktop ? 14 : 13,
    minimap: { enabled: isDesktop },
    automaticLayout: true,
    scrollBeyondLastLine: false,
    wordWrap: "on",
    padding: isDesktop ? { top: 18, bottom: 14 } : { top: 8, bottom: 8 },
    folding: isDesktop,
    glyphMargin: false,
    lineNumbersMinChars: isDesktop ? 5 : 3,
    fixedOverflowWidgets: true, // suggestion popups are not clipped on small screens
    readOnly: !roomReady,
    lineNumbers: "on",
    roundedSelection: true,
    cursorBlinking: "smooth",
    smoothScrolling: true,
    renderLineHighlight: isDesktop ? "all" : "line",
    fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
  };

  const editorNode = (
    <div className="relative min-h-[160px] min-w-0 flex-1 bg-[#FAF8F4]">
      <MonacoEditor
        height="100%"
        language={language}
        theme="vs"
        value={code}
        onChange={handleCodeChange}
        onMount={(editor, monaco) => {
          editorRef.current = editor;
          monacoRef.current = monaco;
        }}
        options={monacoOptions}
      />
      {!roomReady && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#F6F3EC]/80 p-4 backdrop-blur-[2px]">
          <div className="rounded-2xl border border-[#D4CCB9] bg-[#FAF8F4] px-5 py-4 text-center shadow-xl">
            {!error && <div className="mx-auto mb-2 h-5 w-5 animate-spin rounded-full border-2 border-[#4D642B]/25 border-t-[#4D642B]" />}
            <p className="text-xs font-semibold text-[#23291E]">{error || "Preparing your workspace..."}</p>
            {error && (
              <button onClick={() => navigate("/dashboard")} className="mt-3 rounded-lg bg-[#4D642B] px-3 py-1.5 text-xs font-bold text-[#F9F7F2]">
                Back to dashboard
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );

  const consoleNode = (fill) => (
    <ConsolePanel
      fill={fill}
      customInput={customInput}
      onInputChange={setCustomInput}
      output={output}
      executionError={executionError}
      executionMeta={executionMeta}
      isRunning={isRunning}
      onClear={clearConsole}
    />
  );

  const chatNode = (active) => (
    <ChatPanel
      messages={socket.messages}
      currentUserId={myId}
      isOwner={isOwner}
      typingUsers={socket.chatTypingUsers}
      disabled={!roomReady}
      active={active}
      soundOn={soundOn}
      onToggleSound={toggleSound}
      onSend={socket.sendMessage}
      onDelete={socket.deleteMessage}
      onTyping={socket.notifyChatTyping}
      onStopTyping={socket.stopChatTyping}
    />
  );

  const teamNode = (
    <CollaboratorsList collaborators={socket.collaborators} ownerId={socket.roomInfo.ownerId} onCopyId={handleCopyRoomId} copied={copied} />
  );

  const languageSelect = (
    <label className="flex h-9 items-center gap-2 rounded-xl border border-[#CFC6B4] bg-[#FAF8F4] px-3 text-xs font-semibold text-[#23291E]">
      <span className="h-2 w-2 rounded-full bg-[#4D642B]" />
      <select aria-label="Language" value={language} onChange={handleLanguageChange} className="max-w-[120px] bg-transparent outline-none">
        {LANGUAGES.map((l) => (
          <option key={l.value} className="bg-[#FAF8F4] text-[#23291E]" value={l.value}>{l.label}</option>
        ))}
      </select>
    </label>
  );

  const saveButtonBase =
    "inline-flex h-9 items-center justify-center gap-2 rounded-xl border border-[#4D642B]/35 bg-[#4D642B]/12 px-3 text-xs font-bold text-[#3F5322] transition hover:border-[#4D642B]/60 hover:bg-[#4D642B]/20 disabled:cursor-not-allowed disabled:opacity-40 sm:px-4";

  const runButton = (
    <button
      onClick={handleRunCode}
      disabled={isRunning || !roomReady}
      className="inline-flex h-9 items-center justify-center gap-2 rounded-xl bg-[#4D642B] px-4 text-xs font-extrabold text-[#F9F7F2] shadow-sm transition hover:bg-[#3F5322] disabled:cursor-not-allowed disabled:opacity-40"
    >
      <Play size={13} fill="currentColor" />
      {isRunning ? "Running..." : "Run"}
    </button>
  );

  const toolbar = (
    <section className="flex shrink-0 items-center justify-between gap-2 border-b border-[#DDD5C5] bg-[#EFEAE0] px-3 py-2 sm:px-6 sm:py-3">
      <div className="flex min-w-0 items-center gap-3">
        {languageSelect}
        {isDesktop && (
          <>
            <div className="flex items-center gap-2 text-xs text-[#68705E]">
              <span>src</span><span className="text-[#9AA190]">/</span><span className="font-medium text-[#23291E]">main.{lang.ext}</span>
            </div>
            <span className="inline-flex items-center gap-2 text-[11px] text-[#5C6652]">
              <span className={`h-1.5 w-1.5 rounded-full ${isSnippetMode && !isDirty && !isDraft ? "bg-emerald-600" : "bg-amber-500"}`} />
              {isSnippetMode ? (isDraft || isDirty ? "Unsaved changes" : "All changes saved") : "Room autosync enabled"}
            </span>
          </>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {isSnippetMode ? (
          <button onClick={handleSaveSnippet} disabled={!roomReady || isSaving} className={saveButtonBase}>
            <Save size={14} />
            {isSaving ? "Saving..." : isDesktop ? (isDraft ? "Save snippet" : "Update snippet") : "Save"}
          </button>
        ) : (
          <>
            {isDesktop && (
              <button onClick={() => setModal("saveSnippet")} disabled={!roomReady} className={saveButtonBase}>
                <Save size={14} /> Save to my snippets
              </button>
            )}
            <button onClick={() => setModal("saveAll")} disabled={!roomReady} className={saveButtonBase}>
              <Share2 size={14} /> {isDesktop ? "Save for everyone" : "Save"}
            </button>
          </>
        )}
        {runButton}
      </div>
    </section>
  );

  const unreadBadge = unread > 0 && (
    <span data-testid="unread-badge" className="absolute -right-3 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[9px] font-bold leading-none text-white">
      {unread > 99 ? "99+" : unread}
    </span>
  );

  // ---------- desktop layout ----------
  const desktopBody = (
    <div className="flex min-h-0 flex-1 flex-row">
      <section className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="flex h-10 shrink-0 items-center justify-between border-b border-[#DDD5C5] bg-[#F6F3EC] px-5">
          <div className="flex h-full items-center gap-2 border-b-2 border-[#4D642B] px-2 text-xs font-semibold text-[#23291E]">
            <Code2 size={13} className="text-[#4D642B]" />main.{lang.ext}
            {isSnippetMode && (isDraft || isDirty) && <span className="ml-1 h-1.5 w-1.5 rounded-full bg-amber-500" />}
          </div>
          <div className="min-w-0 truncate pl-3 text-[10px] text-[#68705E]">
            {isSnippetMode
              ? isDraft ? "Private draft" : "Personal snippet"
              : socket.typingUsers.length > 0 ? `${socket.typingUsers.map((u) => u.name).join(", ")} typing in editor...` : "● Everyone is up to date"}
          </div>
        </div>

        {editorNode}
        {consoleNode(false)}

        <footer className="flex h-7 shrink-0 items-center justify-between gap-3 border-t border-[#DDD5C5] bg-[#EFEAE0] px-5 text-[10px] font-medium text-[#5C6652]">
          <span className="flex items-center gap-1.5">
            <span className={`h-1.5 w-1.5 rounded-full ${statusOk ? "bg-emerald-600" : "bg-amber-500"}`} />
            {isSnippetMode ? "Local workspace" : statusOk ? "Socket connected" : "Connecting"}
          </span>
          <span>UTF-8</span>
          <span>{lang.label}</span>
          <span>{lineCount} lines</span>
        </footer>
      </section>

      {isRoom && (
        <aside className="flex w-[330px] shrink-0 flex-col border-l border-[#DDD5C5] bg-[#F6F3EC] xl:w-[360px]">
          <div className="flex h-12 shrink-0 items-stretch border-b border-[#DDD5C5] bg-[#EFEAE0]/60 px-3">
            {[
              { id: "chat", label: "Chat", badge: unreadBadge },
              { id: "team", label: "Team", count: socket.collaborators.length },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => selectSideTab(tab.id)}
                aria-pressed={sideTab === tab.id}
                className={`relative flex flex-1 items-center justify-center gap-2 text-xs font-bold transition ${
                  sideTab === tab.id ? "text-[#3F5322]" : "text-[#68705E] hover:text-[#23291E]"
                }`}
              >
                <span className="relative">{tab.label}{tab.badge}</span>
                {tab.count !== undefined && (
                  <span className="rounded-full bg-[#E3DCCD] px-1.5 py-0.5 text-[9px] text-[#4A5440]">{tab.count}</span>
                )}
                {sideTab === tab.id && <span className="absolute bottom-0 left-5 right-5 h-0.5 rounded-full bg-[#4D642B]" />}
              </button>
            ))}
          </div>

          <div hidden={sideTab !== "chat"} className="flex min-h-0 flex-1 flex-col">{chatNode(sideTab === "chat")}</div>
          <div hidden={sideTab !== "team"} className="flex min-h-0 flex-1 flex-col">{teamNode}</div>

          <div className="flex shrink-0 items-center justify-center gap-2 border-t border-[#DDD5C5] bg-[#F6F3EC] px-3 py-2.5 text-[9px] text-[#7A8270]">
            <Code2 size={10} className="text-[#4D642B]" />SyncHub · Real-time collaboration
          </div>
        </aside>
      )}
    </div>
  );

  // ---------- phone / tablet layout ----------
  const tabs = [
    { id: "code", label: "Code", icon: Code2 },
    { id: "console", label: "Console", icon: Terminal },
    ...(isRoom
      ? [
          { id: "chat", label: "Chat", icon: MessageSquare, badge: unreadBadge },
          { id: "team", label: "Team", icon: Users },
        ]
      : []),
  ];

  const mobileBody = (
    <>
      <div className="relative min-h-0 flex-1">
        <div hidden={mobileTab !== "code"} data-testid="panel-code" className="flex h-full min-h-0 flex-col">{editorNode}</div>
        <div hidden={mobileTab !== "console"} data-testid="panel-console" className="h-full min-h-0">{consoleNode(true)}</div>
        {isRoom && (
          <>
            <div hidden={mobileTab !== "chat"} data-testid="panel-chat" className="flex h-full min-h-0 flex-col bg-[#F6F3EC]">{chatNode(mobileTab === "chat")}</div>
            <div hidden={mobileTab !== "team"} data-testid="panel-team" className="flex h-full min-h-0 flex-col bg-[#F6F3EC]">{teamNode}</div>
          </>
        )}
      </div>

      <nav aria-label="Editor sections" className="flex shrink-0 border-t border-[#DDD5C5] bg-[#EFEAE0] pb-[env(safe-area-inset-bottom)]">
        {tabs.map(({ id, label, icon: Icon, badge }) => (
          <button
            key={id}
            onClick={() => selectMobileTab(id)}
            aria-current={mobileTab === id ? "page" : undefined}
            className={`relative flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-semibold ${
              mobileTab === id ? "text-[#3F5322]" : "text-[#68705E]"
            }`}
          >
            <span className="relative"><Icon size={19} />{badge}</span>
            {label}
          </button>
        ))}
      </nav>
    </>
  );

  return (
    <main className="flex h-dvh min-h-0 flex-col overflow-hidden bg-[#F6F3EC] text-[#23291E] selection:bg-[#4D642B]/20">
      <EditorHeader
        compact={!isDesktop}
        title={isSnippetMode ? snippetName || "Loading snippet..." : roomTitle}
        subtitle={isSnippetMode ? (isDraft ? "New personal snippet" : "Personal snippet") : `Room ${roomId}`}
        statusLabel={statusLabel}
        statusOk={statusOk}
        showCopyId={isRoom}
        copied={copied}
        onCopyId={handleCopyRoomId}
        onDashboard={handleDashboard}
        menuItems={menuItems}
      />

      {toolbar}
      {isDesktop ? desktopBody : mobileBody}

      <ConfirmModal
        open={modal === "discard"}
        title="Leave without saving?"
        message="This snippet has unsaved changes. If you leave now, they will be lost."
        confirmLabel="Leave"
        danger
        onConfirm={() => navigate("/dashboard")}
        onCancel={() => setModal(null)}
      />
      <ConfirmModal
        open={modal === "saveAll"}
        title="Save for everyone?"
        message="The current code is saved into every member's snippets. If they already have it, their copy is updated."
        confirmLabel="Save for everyone"
        busy={modalBusy}
        onConfirm={handleSaveForEveryone}
        onCancel={() => setModal(null)}
      />
      <ConfirmModal
        open={modal === "leave"}
        title="Leave this room?"
        message="You will lose access until someone shares the room ID with you again."
        confirmLabel="Leave room"
        danger
        busy={modalBusy}
        onConfirm={handleLeaveRoom}
        onCancel={() => setModal(null)}
      />
      <ConfirmModal
        open={modal === "delete"}
        title="Delete this room?"
        message="The room is deleted for everyone and everyone inside is sent back to their dashboard. This cannot be undone."
        confirmLabel="Delete room"
        danger
        busy={modalBusy}
        onConfirm={handleDeleteRoom}
        onCancel={() => setModal(null)}
      />
      <PromptModal
        open={modal === "saveSnippet"}
        title="Save to my snippets"
        label="Snippet name"
        defaultValue={roomTitle ? `${roomTitle} snippet`.slice(0, 100) : "My snippet"}
        confirmLabel="Save snippet"
        busy={modalBusy}
        onSubmit={handleSaveToMySnippets}
        onCancel={() => setModal(null)}
      />
    </main>
  );
};

export default CodeEditor;