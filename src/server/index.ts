import app from "./app.js";
import { createServer } from "node:http";
import { ENV } from "../config/env.js";

const PORT = ENV.PORT;

const server = createServer(app);

server.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
});

process.on("SIGINT", () => server.close(() => process.exit(0)));
process.on("SIGTERM", () => server.close(() => process.exit(0)));
