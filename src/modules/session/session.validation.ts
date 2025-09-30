import { z } from "zod";

//  Create session (used internally after login)
export const createSessionSchema = z.object({
    userId: z.uuid(),
    refreshToken: z.string().min(1), // will be hashed before saving
    userAgent: z.string().optional(),
    ipAddress: z.string().optional(),
    expiresAt: z.date(),
});

// Validate session by ID
export const validateSessionSchema = z.object({
    sessionId: z.uuid(),
});
