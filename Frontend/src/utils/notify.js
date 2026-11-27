// Small helpers for chat notifications: tab title, sound preference, beep.
const SOUND_KEY = "synchub:chat-sound";

export const isSoundEnabled = () => {
  try {
    return localStorage.getItem(SOUND_KEY) === "1";
  } catch {
    return false;
  }
};

export const setSoundEnabled = (enabled) => {
  try {
    localStorage.setItem(SOUND_KEY, enabled ? "1" : "0");
  } catch {
    /* storage can be blocked, ignore */
  }
};

// "(2) New message" while there are unread messages, otherwise the normal title
export const buildTitle = (baseTitle, unread) =>
  unread > 0 ? `(${unread > 99 ? "99+" : unread}) New message` : baseTitle;

export const setDocumentTitle = (baseTitle, unread) => {
  document.title = buildTitle(baseTitle, unread);
};

// Short soft "ding" using WebAudio (no audio file needed)
export const playNotificationSound = () => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1175, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.15, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.3);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.32);
    osc.onended = () => ctx.close();
  } catch {
    /* autoplay blocked etc. */
  }
};
