import "dotenv/config";
import Fastify from "fastify";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import rateLimit from "@fastify/rate-limit";
import { todoRoutes } from "./routes/todos";

const app = Fastify({ logger: true });

await app.register(helmet);
await app.register(cors, {
  origin: ["http://localhost:3000"],
  methods: ["GET", "POST", "PATCH", "DELETE"]
});
await app.register(rateLimit, {
  max: 120,
  timeWindow: "1 minute"
});

app.get("/api/health", async () => ({ status: "ok" }));
await app.register(todoRoutes);

const port = Number(process.env.PORT ?? 3001);
try {
  await app.listen({ port, host: "0.0.0.0" });
} catch (error) {
  app.log.error(error);
  process.exit(1);
}
