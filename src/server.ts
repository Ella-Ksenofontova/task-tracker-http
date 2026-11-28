import { app } from "./app.js";
import { db } from "./db.js";

const server = app.listen(3000, "127.0.0.1", () => {
    console.log("API: http://127.0.0.1:3000/api/tasks");
});

process.on("SIGINT", () => {
    server.close(() => {
        void db.$disconnect();
    });
});