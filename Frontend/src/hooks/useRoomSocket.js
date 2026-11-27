import { useCallback, useEffect, useRef, useState } from "react";
import { createSocket } from "../services/socket";

const CODE_THROTTLE_MS = 125; // ~8 updates / second
const TYPING_STOP_MS = 1000;

// All real-time room logic (socket connection, code/language sync, chat, presence).
// The page passes `handlers` (onJoined, onRemoteCode, onLanguage, onMessage,
// onUserJoined, onRoomDeleted, onKicked); they are read through a ref so they
// never cause a reconnect.
const useRoomSocket = ({ roomId, enabled, handlers }) => {
  const [connected, setConnected] = useState(false);
  const [roomReady, setRoomReady] = useState(false);
  const [error, setError] = useState("");
  const [roomInfo, setRoomInfo] = useState({ name: "", ownerId: "" });
  const [collaborators, setCollaborators] = useState([]);
  const [typingUsers, setTypingUsers] = useState([]);
  const [chatTypingUsers, setChatTypingUsers] = useState([]);
  const [messages, setMessages] = useState([]);

  const socketRef = useRef(null);
  const handlersRef = useRef(handlers);
  const readyRef = useRef(false);

  const codeTimerRef = useRef(null);
  const pendingCodeRef = useRef(null);
  const lastCodeEmitRef = useRef(0);
  const typingTimerRef = useRef(null);
  const typingRef = useRef(false);
  const chatTypingTimerRef = useRef(null);
  const chatTypingRef = useRef(false);

  useEffect(() => {
    handlersRef.current = handlers;
  });

  useEffect(() => {
    readyRef.current = roomReady;
  }, [roomReady]);

  useEffect(() => {
    if (!enabled) return;

    const token = localStorage.getItem("token");
    if (!token) return;

    const socket = createSocket(token);
    socketRef.current = socket;

    const addUser = (setter) => ({ user } = {}) => {
      if (!user?.id) return;
      setter((prev) => (prev.some((u) => u.id === user.id) ? prev : [...prev, user]));
    };
    const removeUser = (setter) => ({ user } = {}) => {
      if (!user?.id) return;
      setter((prev) => prev.filter((u) => u.id !== user.id));
    };

    socket.on("connect", () => {
      setConnected(true);
      setError("");
      socket.emit("join-room", roomId);
    });

    socket.on("disconnect", () => {
      setConnected(false);
      setRoomReady(false);
      setCollaborators([]);
      setTypingUsers([]);
      setChatTypingUsers([]);
    });

    socket.on("connect_error", (err) => setError(err.message));

    socket.on("room-joined", (data) => {
      setRoomInfo({ name: data.name || "", ownerId: data.ownerId || "" });
      setRoomReady(true);
      setError("");
      handlersRef.current?.onJoined?.(data);
    });

    socket.on("room-error", (data) => {
      setError(data.message);
      setRoomReady(false);
    });

    socket.on("code-update", (data) => handlersRef.current?.onRemoteCode?.(data.code));
    socket.on("language-update", (data) => handlersRef.current?.onLanguage?.(data.language, data.user));

    socket.on("collaborators-update", (data) => setCollaborators(data.collaborators || []));

    socket.on("user-joined", ({ user } = {}) => handlersRef.current?.onUserJoined?.(user));
    socket.on("room-deleted", () => handlersRef.current?.onRoomDeleted?.());
    socket.on("room-kicked", (data) => handlersRef.current?.onKicked?.(data));

    socket.on("user-typing", addUser(setTypingUsers));
    socket.on("user-stop-typing", removeUser(setTypingUsers));
    socket.on("chat-user-typing", addUser(setChatTypingUsers));
    socket.on("chat-user-stop-typing", removeUser(setChatTypingUsers));

    socket.on("chat-history", (history) => setMessages(Array.isArray(history) ? history : []));
    socket.on("chat-message", (msg) => {
      setMessages((prev) => (prev.some((m) => m._id === msg._id) ? prev : [...prev, msg]));
      handlersRef.current?.onMessage?.(msg);
    });
    socket.on("message-deleted", ({ _id } = {}) => {
      setMessages((prev) => prev.map((m) => (m._id === _id ? { ...m, deleted: true, message: "" } : m)));
    });

    socket.connect();

    return () => {
      clearTimeout(codeTimerRef.current);
      clearTimeout(typingTimerRef.current);
      clearTimeout(chatTypingTimerRef.current);
      codeTimerRef.current = null;
      typingRef.current = false;
      chatTypingRef.current = false;
      socket.disconnect();
      socketRef.current = null;
      setConnected(false);
      setRoomReady(false);
    };
  }, [roomId, enabled]);

  const canEmit = () => socketRef.current?.connected && readyRef.current;

  const flushCode = useCallback(() => {
    codeTimerRef.current = null;
    if (pendingCodeRef.current === null || !canEmit()) return;
    socketRef.current.emit("code-change", { roomId, code: pendingCodeRef.current });
    pendingCodeRef.current = null;
    lastCodeEmitRef.current = Date.now();
  }, [roomId]);

  // Throttled: at most ~8 emits per second, the last value always gets sent
  const sendCode = useCallback(
    (code) => {
      pendingCodeRef.current = code;
      const wait = CODE_THROTTLE_MS - (Date.now() - lastCodeEmitRef.current);
      if (wait <= 0) {
        clearTimeout(codeTimerRef.current);
        flushCode();
      } else if (!codeTimerRef.current) {
        codeTimerRef.current = setTimeout(flushCode, wait);
      }

      if (!canEmit()) return;
      if (!typingRef.current) {
        typingRef.current = true;
        socketRef.current.emit("user-typing", { roomId });
      }
      clearTimeout(typingTimerRef.current);
      typingTimerRef.current = setTimeout(() => {
        socketRef.current?.emit("user-stop-typing", { roomId });
        typingRef.current = false;
      }, TYPING_STOP_MS);
    },
    [roomId, flushCode]
  );

  const sendLanguage = useCallback(
    (language) => {
      if (canEmit()) socketRef.current.emit("language-change", { roomId, language });
    },
    [roomId]
  );

  const stopChatTyping = useCallback(() => {
    clearTimeout(chatTypingTimerRef.current);
    chatTypingTimerRef.current = null;
    if (chatTypingRef.current && socketRef.current?.connected) {
      socketRef.current.emit("chat-user-stop-typing", { roomId });
    }
    chatTypingRef.current = false;
  }, [roomId]);

  const notifyChatTyping = useCallback(
    (hasText) => {
      if (!canEmit()) return;
      if (!hasText) return stopChatTyping();
      if (!chatTypingRef.current) {
        chatTypingRef.current = true;
        socketRef.current.emit("chat-user-typing", { roomId });
      }
      clearTimeout(chatTypingTimerRef.current);
      chatTypingTimerRef.current = setTimeout(stopChatTyping, TYPING_STOP_MS);
    },
    [roomId, stopChatTyping]
  );

  const sendMessage = useCallback(
    (text) => {
      const trimmed = text.trim();
      if (!trimmed || !canEmit()) return false;
      stopChatTyping();
      socketRef.current.emit("send-message", { roomId, message: trimmed });
      return true;
    },
    [roomId, stopChatTyping]
  );

  const deleteMessage = useCallback(
    (messageId) => {
      if (canEmit()) socketRef.current.emit("delete-message", { roomId, messageId });
    },
    [roomId]
  );

  return {
    connected,
    roomReady,
    error,
    roomInfo,
    collaborators,
    typingUsers,
    chatTypingUsers,
    messages,
    sendCode,
    sendLanguage,
    sendMessage,
    deleteMessage,
    notifyChatTyping,
    stopChatTyping,
  };
};

export default useRoomSocket;
