import express from "express";
import { errorHandler, HttpError } from "./errors.js";
import { tasksRouter } from "./tasks.js";

export const app = express();
app.get("/health", (_request, response) => {
    response.json({ status: "ok" });
});

app.use((request, _response, next) => {
    const hasJsonBody =
        request.method === "POST" || request.method === "PATCH";
    if (hasJsonBody && !request.is("application/json")) {
        next(new HttpError(415, "Используйте application/json."));
        return;
    }
    next();
});
app.use(express.json({ limit: "10kb" }));

app.use("/api/tasks", tasksRouter);

app.use((_request, _response, next) => {
    next(new HttpError(404, "Маршрут не найден."));
});
app.use(errorHandler);