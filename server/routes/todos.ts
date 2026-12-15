import type { FastifyInstance } from "fastify";
import { asc, eq } from "drizzle-orm";
import { db } from "../db";
import { todos } from "../db/schema";

type TodoParams = { id: string };
type CreateTodoBody = { title: string };
type UpdateTodoBody = { title?: string; completed?: boolean };

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function todoRoutes(app: FastifyInstance) {
  app.get("/api/todos", async () => {
    return db.select().from(todos).orderBy(asc(todos.createdAt));
  });

  app.post<{ Body: CreateTodoBody }>("/api/todos", async (request, reply) => {
    const title = request.body?.title?.trim();
    if (!title || title.length > 240) {
      return reply.code(400).send({ message: "Title must be between 1 and 240 characters." });
    }

    const [created] = await db.insert(todos).values({ title }).returning();
    return reply.code(201).send(created);
  });

  app.patch<{ Params: TodoParams; Body: UpdateTodoBody }>("/api/todos/:id", async (request, reply) => {
    const { id } = request.params;
    if (!uuidPattern.test(id)) return reply.code(400).send({ message: "Invalid todo ID." });

    const updates: UpdateTodoBody = {};
    if (typeof request.body?.completed === "boolean") updates.completed = request.body.completed;
    if (typeof request.body?.title === "string") {
      const title = request.body.title.trim();
      if (!title || title.length > 240) {
        return reply.code(400).send({ message: "Title must be between 1 and 240 characters." });
      }
      updates.title = title;
    }
    if (Object.keys(updates).length === 0) {
      return reply.code(400).send({ message: "Provide a title or completed value to update." });
    }

    const [updated] = await db.update(todos).set(updates).where(eq(todos.id, id)).returning();
    if (!updated) return reply.code(404).send({ message: "Todo not found." });
    return updated;
  });

  app.delete<{ Params: TodoParams }>("/api/todos/:id", async (request, reply) => {
    const { id } = request.params;
    if (!uuidPattern.test(id)) return reply.code(400).send({ message: "Invalid todo ID." });

    const [deleted] = await db.delete(todos).where(eq(todos.id, id)).returning({ id: todos.id });
    if (!deleted) return reply.code(404).send({ message: "Todo not found." });
    return reply.code(204).send();
  });
}
