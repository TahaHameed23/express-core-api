import { z } from "zod";

export const CreateUserSchema = z.object({
    email: z.email("Invalid email format"),
    password: z
        .string()
        .min(8, "Password must be at least 8 characters long")
        .max(100, "Password too long"),
    name: z
        .string()
        .min(2, "Name must be at least 2 characters long")
        .max(50, "Name too long"),
});

export const UpdateUserSchema = z.object({
    name: z.string().min(2).max(50).optional(),
    password: z.string().min(8).max(100).optional(),
});

// User login schema
export const LoginUserSchema = z.object({
    email: z.email(),
    password: z.string(),
});

export type CreateUserDTO = z.infer<typeof CreateUserSchema>;
export type UpdateUserDTO = z.infer<typeof UpdateUserSchema>;
export type LoginUserDTO = z.infer<typeof LoginUserSchema>;
