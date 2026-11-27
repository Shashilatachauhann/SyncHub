const Room = require("../models/Room");

const FLUSH_INTERVAL_MS = 1000;

const rooms = new Map(); 

const entryFor = (roomId) => {
  if (!rooms.has(roomId)) rooms.set(roomId, { code: null, dirty: false, timer: null });
  return rooms.get(roomId);
};

const getCode = (roomId) => rooms.get(roomId)?.code ?? undefined;

const flush = async (roomId) => {
  const entry = rooms.get(roomId);
  if (!entry) return;

  if (entry.timer) {
    clearTimeout(entry.timer);
    entry.timer = null;
  }
  if (!entry.dirty) return;

  entry.dirty = false;
  try {
    await Room.updateOne({ roomId }, { $set: { code: entry.code } });
  } catch (error) {
    entry.dirty = true; 
    console.error("Room code flush error:", error.message);
  }
};

const setCode = (roomId, code) => {
  const entry = entryFor(roomId);
  entry.code = code;
  entry.dirty = true;

  if (!entry.timer) {
    entry.timer = setTimeout(() => flush(roomId), FLUSH_INTERVAL_MS);
  }
};


const release = async (roomId) => {
  await flush(roomId);
  rooms.delete(roomId);
};


const discard = (roomId) => {
  const entry = rooms.get(roomId);
  if (entry?.timer) clearTimeout(entry.timer);
  rooms.delete(roomId);
};

const flushAll = async () => {
  await Promise.all([...rooms.keys()].map((roomId) => flush(roomId)));
};

module.exports = { getCode, setCode, flush, release, discard, flushAll };
