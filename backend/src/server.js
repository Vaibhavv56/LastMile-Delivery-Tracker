import http from "http";
import { Server } from "socket.io";
import { PrismaClient } from "@prisma/client";
import app from "./app.js";

const PORT = process.env.PORT || 5000;
const prisma = new PrismaClient();

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

app.set("io", io);

io.on("connection", (socket) => {
  console.log(`WebSocket client connected: ${socket.id}`);
  socket.on("disconnect", () => {
    console.log(`WebSocket client disconnected: ${socket.id}`);
  });
});

// Export io so we can emit events from other modules
export { io };

// Active agents must keep a fresh GPS fix. Stale location drops them offline.
setInterval(async () => {
  try {
    const cutoff = new Date(Date.now() - 2 * 60 * 1000);
    await prisma.agentProfile.updateMany({
      where: {
        availability: true,
        OR: [
          { location: { is: null } },
          { location: { lastSeen: { lt: cutoff } } }
        ]
      },
      data: { availability: false }
    });
  } catch (err) {
    console.error("Agent location watchdog error:", err);
  }
}, 30000);

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});