import z from "zod";


export const RegisterUserSchema = z.object(
    {
        name: z.string({ error: "Name is required" }),
        email: z.string({ error: "Invalid email format" }),
    },

    {error:"El cuerpo debe de ser un JSON"}

)

export type RegisterUserInput = z.infer<typeof RegisterUserSchema>
