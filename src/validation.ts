import { HttpError } from "./errors.js";
import type { TaskStatus, Priority } from "./generated/prisma/enums.js";

export type NewTask = { title: string, priority?: Priority };
export type TaskPatch = { title?: string; status?: TaskStatus, priority?: Priority };

export function parseTitle(value: unknown): string {
    if (typeof value !== "string") {
        throw new HttpError(400, "title должен быть строкой.");
    }
    const title = value.trim();
    if (title.length < 1 || title.length > 80) {
        throw new HttpError(400, "Длина title после trim: 1–80.");
    }
    return title;
}

export function parseNewTask(value: unknown): NewTask {
    if (
        typeof value !== "object" || value === null ||
        Array.isArray(value) || !("title" in value)
    ) {
        throw new HttpError(400, "Нужен объект с полем title.");
    }

    const title = parseTitle(value.title)

    if ("priority" in value) {
        if (!(value.priority === "low" || value.priority === "normal" || value.priority === "high")) {
            throw new HttpError(400, "Допустимые приоритеты: low, normal и high.")
        }

        return { title, priority: value.priority };
    }

    return { title };
}

export function parseId(value: unknown): number {
    if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) {
        throw new HttpError(400, "id: положительное целое число.");
    }
    const id = Number(value);
    if (!Number.isSafeInteger(id)) {
        throw new HttpError(400, "id выходит за допустимый диапазон.");
    }
    return id;
}

export function parseTaskPatch(value: unknown): TaskPatch {
    if (
        typeof value !== "object" || value === null ||
        Array.isArray(value)
    ) {
        throw new HttpError(400, "Нужен объект изменений.");
    }
    const patch: TaskPatch = {};
    if ("title" in value) {
        patch.title = parseTitle(value.title);
    }

    if ("status" in value) {
        if (value.status !== "todo" && value.status !== "doing" && value.status !== "done") {
            throw new HttpError(400, "Допустимы следующие статусы: todo, doing и done.");
        }

        patch.status = value.status;
    }

    if ("priority" in value) {
        if (value.priority !== "low" && value.priority !== "normal" && value.priority !== "high") {
            throw new HttpError(400, "Допустимы следующие приоритеты: low, normal и high.");
        }

        patch.priority = value.priority;
    }

    if (!("title" in patch) && !("status" in patch) && !("priority" in patch)) {
        throw new HttpError(400, "Передайте title, status или priority.");
    }
    return patch;
}