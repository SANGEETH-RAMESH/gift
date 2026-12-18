import { z } from "zod";

export const loginFormSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export type LoginFormValues = z.infer<typeof loginFormSchema>;

const hexColorRegex = /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/;

export const clueFormSchema = z.object({
  clueNumber: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  clueText: z
    .string()
    .trim()
    .min(3, "Clue text must be at least 3 characters")
    .max(500, "Clue text must be under 500 characters"),
  expectedAnswer: z
    .string()
    .trim()
    .min(1, "Expected answer is required")
    .max(150, "Expected answer must be under 150 characters"),
});

export const challengeFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Challenge title must be at least 2 characters")
    .max(150, "Challenge title must be under 150 characters"),
  uniqueCode: z
    .string()
    .trim()
    .regex(
      /^[a-zA-Z0-9_-]{4,40}$/,
      "Code must be 4-40 letters, numbers, dashes, or underscores"
    ),
  isActive: z.boolean(),
  personName: z
    .string()
    .trim()
    .min(1, "Person's full name is required")
    .max(150),
  designation: z.string().trim().max(120).optional().default(""),
  department: z.string().trim().max(120).optional().default(""),
  clues: z.tuple([clueFormSchema, clueFormSchema, clueFormSchema]),
  successMessage: z
    .string()
    .trim()
    .min(1, "Success message is required")
    .max(400),
  failureMessage: z
    .string()
    .trim()
    .min(1, "Failure message is required")
    .max(400),
  allowRetry: z.boolean(),
  qrSettings: z.object({
    foregroundColor: z.string().regex(hexColorRegex, "Invalid hex color"),
    backgroundColor: z.string().regex(hexColorRegex, "Invalid hex color"),
  }),
});

export type ChallengeFormValues = z.infer<typeof challengeFormSchema>;

export const answerFormSchema = z.object({
  answer: z
    .string()
    .trim()
    .min(1, "Please enter a person's name")
    .max(150, "Name is too long"),
});

export type AnswerFormValues = z.infer<typeof answerFormSchema>;
