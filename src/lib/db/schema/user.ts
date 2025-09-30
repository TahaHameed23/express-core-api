import { pgTable, text, uuid, timestamp, boolean } from "drizzle-orm/pg-core";
import { InferSelectModel, InferInsertModel } from "drizzle-orm";

export const users = pgTable("users", {
    id: uuid("id").primaryKey().defaultRandom(),
    email: text("email").notNull().unique(), // unique login identifier
    passwordHash: text("password_hash").notNull(), // store hashed password
    name: text("name").notNull(),
    role: text("role").default("user").notNull(), // role for RBAC, e.g., 'user' or 'admin'
    isEmailVerified: boolean("is_email_verified").default(false).notNull(), // email verification flag
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(), // for auditing changes
});

export type User = InferSelectModel<typeof users>;
export type NewUser = InferInsertModel<typeof users>;
