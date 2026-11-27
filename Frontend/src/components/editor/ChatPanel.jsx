import { useEffect, useRef, useState } from "react";
import { ArrowDown, Bell, BellOff, Ban, Send, Trash2 } from "lucide-react";

const formatTime = (date) =>
    date ? new Date(date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "";

const NEAR_BOTTOM_PX = 80;

const ChatPanel = ({
    messages,
    currentUserId,
    isOwner,
    typingUsers,
    disabled,
    active,
    soundOn,
    onToggleSound,
    onSend,
    onDelete,
    onTyping,
    onStopTyping,
}) => {
    const [input, setInput] = useState("");
    const [showPill, setShowPill] = useState(false);
    const listRef = useRef(null);
    const atBottomRef = useRef(true);
    const lastCountRef = useRef(0);

    const scrollToBottom = () => {
        const el = listRef.current;
        if (el) el.scrollTop = el.scrollHeight;
        atBottomRef.current = true;
        setShowPill(false);
    };

    const handleScroll = () => {
        const el = listRef.current;
        if (!el) return;
        const near = el.scrollHeight - el.scrollTop - el.clientHeight < NEAR_BOTTOM_PX;
        atBottomRef.current = near;
        if (near) setShowPill(false);
    };

    useEffect(() => {
        const added = messages.length > lastCountRef.current;
        lastCountRef.current = messages.length;
        if (!added) return;

        const last = messages[messages.length - 1];
        const own = String(last?.sender) === String(currentUserId);

        if (atBottomRef.current || own) {
            scrollToBottom();
        } else {
            setShowPill(true);
        }
    }, [messages, currentUserId]);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        if (active) scrollToBottom();
    }, [active]);

    const submit = (e) => {
        e.preventDefault();
        if (!input.trim() || disabled) return;
        if (onSend(input)) setInput("");
    };

    const handleChange = (e) => {
        setInput(e.target.value);
        onTyping?.(!!e.target.value.trim());
    };

    return (
        <div className="flex min-h-0 flex-1 flex-col bg-[#F6F3EC] text-[#23291E]">
            <div className="flex min-h-11 shrink-0 items-center gap-2 border-b border-[#DDD5C5] bg-[#EFEAE0]/70 px-4 py-2">
                <div className="min-w-0">
                    <p className="text-[11px] font-bold text-[#23291E]">Room conversation</p>
                    <p className="text-[9px] text-[#68705E]">Keep ideas close to the code</p>
                </div>
                <button
                    type="button"
                    onClick={onToggleSound}
                    aria-pressed={soundOn}
                    aria-label={soundOn ? "Mute message sound" : "Enable message sound"}
                    title={soundOn ? "Sound on" : "Sound off"}
                    className={`ml-auto flex h-8 w-8 items-center justify-center rounded-lg border transition ${soundOn
                            ? "border-[#4D642B]/40 bg-[#4D642B]/12 text-[#3F5322]"
                            : "border-[#CFC6B4] text-[#68705E] hover:border-[#4D642B]/40 hover:text-[#3F5322]"
                        }`}
                >
                    {soundOn ? <Bell size={15} /> : <BellOff size={15} />}
                </button>
            </div>

            <div className="flex min-h-8 shrink-0 items-center border-b border-[#E3DCCD] bg-[#F6F3EC] px-4">
                {typingUsers.length > 0 ? (
                    <p className="animate-pulse text-[10px] font-medium text-[#4D642B]">
                        {typingUsers.map((u) => u.name).join(", ")} is typing...
                    </p>
                ) : (
                    <span className="text-[10px] text-[#7A8270]">Messages are shared with this room</span>
                )}
            </div>

            <div className="relative min-h-0 flex-1">
                <div ref={listRef} onScroll={handleScroll} className="h-full space-y-4 overflow-y-auto p-4">
                    {messages.length === 0 ? (
                        <div className="flex h-full min-h-24 flex-col items-center justify-center text-center">
                            <p className="text-xs font-semibold text-[#3A4232]">No messages yet</p>
                            <p className="mt-1 max-w-[190px] text-[10px] leading-4 text-[#68705E]">
                                Start a conversation and share ideas with your team.
                            </p>
                        </div>
                    ) : (
                        messages.map((msg, index) => {
                            const own = String(msg.sender) === String(currentUserId);
                            const canDelete = !msg.deleted && (own || isOwner);

                            return (
                                <article key={msg._id || index} className={`group flex flex-col ${own ? "items-end" : "items-start"}`}>
                                    <div className="mb-1.5 flex items-center gap-2">
                                        <span className="text-[10px] font-bold text-[#4D642B]">{own ? "You" : msg.senderName}</span>
                                        <time className="text-[9px] text-[#7D8573]">{formatTime(msg.createdAt)}</time>
                                    </div>
                                    <div className={`flex max-w-[92%] items-end gap-1.5 ${own ? "flex-row-reverse" : ""}`}>
                                        {msg.deleted ? (
                                            <div className="flex items-center gap-1.5 rounded-2xl border border-dashed border-[#CFC5B2] bg-[#F1EDE4] px-3 py-2 text-xs italic text-[#7A8270]">
                                                <Ban size={12} /> This message was deleted
                                            </div>
                                        ) : (
                                            <div
                                                className={`wrap-break-words rounded-2xl px-3 py-2 text-xs leading-5 shadow-2xs ${own
                                                        ? "rounded-br-md border border-[#3F5322]/20 bg-[#4D642B] text-[#F9F7F2]"
                                                        : "rounded-bl-md border border-[#D8D0C0] bg-[#ECE6D8] text-[#23291E]"
                                                    }`}
                                            >
                                                {msg.message}
                                            </div>
                                        )}
                                        {canDelete && (
                                            <button
                                                type="button"
                                                onClick={() => onDelete(msg._id)}
                                                aria-label="Delete message"
                                                title="Delete message"
                                                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#7A8270] opacity-70 transition hover:bg-rose-500/10 hover:text-rose-600 hover:opacity-100 lg:opacity-0 lg:group-hover:opacity-100 lg:focus:opacity-100"
                                            >
                                                <Trash2 size={13} />
                                            </button>
                                        )}
                                    </div>
                                </article>
                            );
                        })
                    )}
                </div>

                {showPill && (
                    <button
                        type="button"
                        onClick={scrollToBottom}
                        className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-[#4D642B] px-3.5 py-1.5 text-[11px] font-bold text-[#F9F7F2] shadow-md transition hover:bg-[#3F5322]"
                    >
                        <ArrowDown size={12} /> New messages
                    </button>
                )}
            </div>

            <form onSubmit={submit} className="shrink-0 border-t border-[#DDD5C5] bg-[#EFEAE0] p-3">
                <div className="flex items-center gap-2 rounded-xl border border-[#CFC6B4] bg-[#FAF8F4] p-1.5 focus-within:border-[#4D642B]">
                    <input
                        type="text"
                        value={input}
                        onChange={handleChange}
                        onBlur={onStopTyping}
                        placeholder="Message your team..."
                        maxLength={2000}
                        disabled={disabled}
                        aria-label="Message"
                        className="min-w-0 flex-1 bg-transparent px-2 py-2 text-xs text-[#23291E] outline-none placeholder:text-[#7D8573] disabled:opacity-50"
                    />
                    <button
                        type="submit"
                        disabled={!input.trim() || disabled}
                        aria-label="Send message"
                        className="flex h-8 w-9 shrink-0 items-center justify-center rounded-lg bg-[#4D642B] text-[#F9F7F2] transition hover:bg-[#3F5322] disabled:cursor-not-allowed disabled:opacity-35"
                    >
                        <Send size={15} />
                    </button>
                </div>
                <p className="mt-2 text-center text-[9px] text-[#7A8270]">Enter to send · {input.length}/2000</p>
            </form>
        </div>
    );
};

export default ChatPanel;
