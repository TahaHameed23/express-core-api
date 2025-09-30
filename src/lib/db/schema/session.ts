import {
    pgTable,
    text,
    timestamp,
    uuid,
    boolean,
    index,
} from "drizzle-orm/pg-core";
import { users } from "./user";

export const sessions = pgTable("sessions", {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
        .notNull()
        .references(() => users.id),
    refreshTokenHash: text("refresh_token_hash").notNull(), // hashed refresh token
    userAgent: text("user_agent"), // optional client info
    ipAddress: text("ip_address"), // optional client IP
    revoked: boolean("revoked").default(false).notNull(), // soft revocation
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(), // for tracking session changes
    expiresAt: timestamp("expires_at").notNull(), // expiry for refresh token
});
// create index for fast lookup
