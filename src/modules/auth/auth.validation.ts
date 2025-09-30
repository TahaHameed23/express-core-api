import { z } from "zod";

// Refresh token request schema
export const refreshTokenSchema = z.object({
    refreshToken: z.string().min(1, "Refresh token is required"),
});

// Logout schema (requires session ID or token)
export const logoutSchema = z.object({
    sessionId: z.uuid("Invalid session ID"),
});

//  Revoke all sessions for a user (optional admin/user action)
export const revokeAllSessionsSchema = z.object({
    userId: z.uuid("Invalid user ID"),
});
