// src/server.ts
// Entry point: connect to the database, then start the HTTP server.
import app from "./app.js";
import { env } from "./config/env.js";
import { prisma } from "./config/prisma.js";

async function main() {
  await prisma.$connect();
  console.log("✅ Database connected");

  const server = app.listen(env.PORT, () => {
    console.log(`🚀 FixPulse BD API running on http://localhost:${env.PORT} (${env.NODE_ENV})`);
  });

  // Graceful shutdown: finish open requests, close DB connections.
  const shutdown = (signal: string) => {
    console.log(`\n${signal} received. Shutting down...`);
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
  };
  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

main().catch(async (error) => {
  console.error("❌ Failed to start server:", error);
  await prisma.$disconnect();
  process.exit(1);
});
