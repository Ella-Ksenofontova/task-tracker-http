import { response, Router } from "express";
import type { RequestHandler } from "express";
import type { Task } from "./generated/prisma/client.js";
import { db } from "./db.js";
import { parseNewTask, parseId, parseTaskPatch } from "./validation.js";
import { HttpError } from "./errors.js";

const list: RequestHandler<{}, Task[], unknown> =
    async (_request, response) => {
        const tasks = await db.task.findMany({
            orderBy: { id: "asc" },
        });
        response.json(tasks);
    };

const create: RequestHandler<{}, Task, unknown> =
    async (request, response) => {
        const data = parseNewTask(request.body);
        const task = await db.task.create({ data });
        response.status(201)
            .location(`/api/tasks/${task.id}`).json(task);
    };

const getTask: RequestHandler<{ id: number }, Task | string, unknown> =
    async (request, response) => {
        const id = parseId(request.params.id);
        const task = await db.task.findUnique({ where: { id } });
        if (!task) {
            throw new HttpError(404, "Задача не найдена");
        }

        response.json(task);
    }

const update: RequestHandler<{ id: number }, Task, unknown> =
    async (request, response) => {
        const id = parseId(request.params.id);
        const data = parseTaskPatch(request.body);
        const task = await db.task.update({ where: { id }, data });
        response.json(task);
    }

const deleteTask: RequestHandler<{ id: number }, void, unknown> =
    async (request, response) => {
        const id = parseId(request.params.id);
        await db.task.delete({ where: { id } });
        response.status(204).end();
    }

export const tasksRouter = Router();
tasksRouter.get("/", list);
tasksRouter.post("/", create);
tasksRouter.get("/:id", getTask);
tasksRouter.patch("/:id", update);
tasksRouter.delete("/:id", deleteTask);
