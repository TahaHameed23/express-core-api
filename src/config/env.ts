import { config } from "dotenv";

config({
    path: ["./src/.env.local"],
    encoding: "latin1",
    debug: true,
    override: true,
});

export const ENV = {
    PORT: process.env.PORT,
    DB_URL: process.env.DB_URL,
    DB_FILE_NAME: process.env.DB_FILE_NAME,
    LOG_LEVEL: process.env.LOG_LEVEL || "info",
    NODE_ENV: process.env.NODE_ENV || "development",
};
