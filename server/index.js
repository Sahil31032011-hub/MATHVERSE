import express from "express";
import http from "node:http";
import { Server } from "socket.io";
import { randomInt } from "node:crypto";

const app = express();
app.get("/", (_req, res) => res.json({ name: "MATHVERSE Online", status: "ok" }));
app.get("/health", (_req, res) => res.json({ ok: true, rooms: rooms.size }));
const httpServer = http.createServer(app);
const io = new Server(httpServer, {
  cors: { origin: process.env.CLIENT_ORIGIN || "*", methods: ["GET", "POST"] },
  pingInterval: 25000,
  pingTimeout: 20000
});

const rooms = new Map();
const matchmakingQueue = [];
const codeChars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const makeCode = () => Array.from({length:6}, () => codeChars[randomInt(codeChars.length)]).join("");
const cleanName = (v) => String(v || "Player").replace(/[<>\u0000-\u001f]/g, "").trim().slice(0, 16) || "Player";
const publicRoom = (room) => ({
  code: room.code,
  players: [...room.players.values()].map(p => ({ id:p.id, name:p.name, avatar:p.avatar })),
  status: room.status,
  questionIndex: room.questionIndex
});
function removeFromQueue(socket) {
  socket.data.matchmaking = false;
  const i = matchmakingQueue.indexOf(socket.id);
  if (i !== -1) matchmakingQueue.splice(i, 1);
}
function pairWaitingPlayers() {
  while (matchmakingQueue.length >= 2) {
    const firstId = matchmakingQueue.shift();
    const secondId = matchmakingQueue.shift();
    const first = io.sockets.sockets.get(firstId);
    const second = io.sockets.sockets.get(secondId);
    if (!first?.connected || !first.data.matchmaking) {
      if (second?.connected && second.data.matchmaking) matchmakingQueue.unshift(secondId);
      continue;
    }
    if (!second?.connected || !second.data.matchmaking) {
      matchmakingQueue.unshift(firstId);
      continue;
    }
    first.data.matchmaking = false;
    second.data.matchmaking = false;
    let code = makeCode();
    while (rooms.has(code)) code = makeCode();
    const room = { code, hostId:first.id, players:new Map(), status:"waiting", questions:[], questionIndex:0, answers:new Map(), scores:new Map() };
    for (const player of [first, second]) {
      room.players.set(player.id, { id:player.id, name:cleanName(player.data.playerName), avatar:String(player.data.playerAvatar || "🦊").slice(0,8) });
      room.scores.set(player.id, 0);
      player.join(code);
      player.data.roomCode = code;
    }
    rooms.set(code, room);
    first.emit("match:found", { room:publicRoom(room), isHost:true });
    second.emit("match:found", { room:publicRoom(room), isHost:false });
  }
}
function leave(socket) {
  removeFromQueue(socket);
  const code = socket.data.roomCode;
  if (!code) return;
  const room = rooms.get(code);
  socket.data.roomCode = null;
  if (!room) return;
  room.players.delete(socket.id);
  socket.leave(code);
  if (!room.players.size) rooms.delete(code);
  else {
    room.hostId = room.players.keys().next().value;
    io.to(code).emit("player:left", { room: publicRoom(room), message: "Your opponent disconnected." });
  }
}
io.on("connection", socket => {
  socket.emit("server:ready", { ok:true });
  socket.on("queue:join", ({name, avatar} = {}, ack = () => {}) => {
    if (socket.data.roomCode) leave(socket);
    if (socket.data.matchmaking) return ack({ok:true, waiting:true});
    socket.data.playerName = cleanName(name);
    socket.data.playerAvatar = String(avatar || "🦊").slice(0,8);
    socket.data.matchmaking = true;
    matchmakingQueue.push(socket.id);
    ack({ok:true, waiting:true});
    pairWaitingPlayers();
  });
  socket.on("queue:leave", (_data, ack = () => {}) => {
    removeFromQueue(socket);
    ack({ok:true});
  });
  socket.on("room:create", ({name, avatar} = {}, ack = () => {}) => {
    leave(socket);
    let code = makeCode();
    while (rooms.has(code)) code = makeCode();
    const room = { code, hostId:socket.id, players:new Map(), status:"waiting", questions:[], questionIndex:0, answers:new Map(), scores:new Map() };
    room.players.set(socket.id, { id:socket.id, name:cleanName(name), avatar:String(avatar || "🦊").slice(0,8) });
    room.scores.set(socket.id, 0);
    rooms.set(code, room);
    socket.join(code); socket.data.roomCode = code;
    ack({ ok:true, room:publicRoom(room) });
  });
  socket.on("room:join", ({code, name, avatar} = {}, ack = () => {}) => {
    const key = String(code || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0,6);
    const room = rooms.get(key);
    if (!room) return ack({ok:false, error:"Room not found. Check the code."});
    if (room.players.size >= 2) return ack({ok:false, error:"This room is full."});
    if (room.status !== "waiting") return ack({ok:false, error:"This match has already started."});
    leave(socket);
    room.players.set(socket.id, {id:socket.id, name:cleanName(name), avatar:String(avatar || "🐼").slice(0,8)});
    room.scores.set(socket.id, 0);
    socket.join(key); socket.data.roomCode = key;
    io.to(key).emit("room:updated", {room:publicRoom(room)});
    ack({ok:true, room:publicRoom(room)});
  });
  socket.on("match:start", ({questions} = {}, ack = () => {}) => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.hostId !== socket.id) return ack({ok:false,error:"Only the room creator can start."});
    if (room.players.size !== 2) return ack({ok:false,error:"Wait for another player to join."});
    if (!Array.isArray(questions) || questions.length < 1 || questions.length > 15) return ack({ok:false,error:"Invalid question set."});
    const safe = questions.map(q => ({
      q:String(q.q || "").slice(0,240),
      opts:Array.isArray(q.opts) ? q.opts.slice(0,6).map(x=>String(x).slice(0,100)) : [],
      ans:String(q.ans ?? "").slice(0,100),
      steps:Array.isArray(q.steps) ? q.steps.slice(0,6).map(x=>String(x).slice(0,180)) : [],
      formula:String(q.formula || "").slice(0,120)
    }));
    if (safe.some(q => !q.q || !q.ans || q.opts.length < 2)) return ack({ok:false,error:"Question data is incomplete."});
    room.questions = safe; room.questionIndex = 0; room.answers.clear(); room.status = "playing";
    for (const id of room.players.keys()) room.scores.set(id, 0);
    io.to(room.code).emit("match:started", {room:publicRoom(room), question:room.questions[0], total:room.questions.length, scores:Object.fromEntries(room.scores)});
    ack({ok:true});
  });
  socket.on("match:answer", ({answer} = {}, ack = () => {}) => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.status !== "playing") return ack({ok:false,error:"No active match."});
    if (!room.players.has(socket.id)) return ack({ok:false,error:"You are not in this match."});
    if (room.answers.has(socket.id)) return ack({ok:false,error:"Answer already submitted."});
    const q = room.questions[room.questionIndex];
    const ok = String(answer ?? "") === q.ans;
    const points = ok ? 10 : 0;
    room.scores.set(socket.id, (room.scores.get(socket.id) || 0) + points);
    room.answers.set(socket.id, {ok, points});
    const result = {playerId:socket.id, ok, points, scores:Object.fromEntries(room.scores), answered:room.answers.size};
    io.to(room.code).emit("match:answerResult", result);
    if (room.answers.size === 2) {
      const last = room.questionIndex + 1 >= room.questions.length;
      const previous = room.questionIndex;
      room.questionIndex++;
      room.answers.clear();
      if (last) {
        room.status = "finished";
        io.to(room.code).emit("match:finished", {scores:Object.fromEntries(room.scores), total:room.questions.length});
      } else {
        io.to(room.code).emit("match:nextQuestion", {index:room.questionIndex, question:room.questions[room.questionIndex], scores:Object.fromEntries(room.scores), previous});
      }
    }
    ack({ok:true, correct:ok, points});
  });
  socket.on("room:leave", () => leave(socket));
  socket.on("disconnect", () => leave(socket));
});

const port = Number(process.env.PORT || 3000);
httpServer.listen(port, "0.0.0.0", () => console.log("MATHVERSE online server listening on", port));
