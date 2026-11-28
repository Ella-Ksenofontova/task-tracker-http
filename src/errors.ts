import type { ErrorRequestHandler } from "express";

export class HttpError extends Error {
    constructor(
        public readonly status: number,
        message: string,
    ) {
        super(message);
    }
}

export const errorHandler: ErrorRequestHandler = (
    error: unknown, _request, response, next,
) => {
    if (response.headersSent) {
        next(error);
        return;
    }
    if (error instanceof HttpError) {
        response.status(error.status).json({ error: error.message });
        return;
    }
    if (error instanceof Error && "type" in error) {
        if (error.type === "entity.parse.failed") {
            response.status(400).json({ error: "Некорректный JSON." });
            return;
        }
        if (error.type === "entity.too.large") {
            response.status(413).json({ error: "Тело запроса слишком велико." });
            return;
        }
    }
    if (error instanceof Error && "code" in error) {
        if (error.code === "P2025") {
            response.status(404).json({ error: "Задача не найдена." });
            return;
        }
    }
    console.error(error);
    response.status(500).json({ error: "Внутренняя ошибка сервера." });
};