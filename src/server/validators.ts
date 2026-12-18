import { z } from "zod";

const hexColorRegex = /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/;

function parseJsonField<T>(val: unknown): T | unknown {
  if (typeof val === "string") {
    try {
      return JSON.parse(val) as T;
    } catch {
      return val;
    }
  }
  return val;
}

function parseBooleanField(val: unknown): boolean | unknown {
  if (typeof val === "boolean") return val;
  if (val === "true") return true;
  if (val === "false") return false;
  return val;
}

export const serverLoginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const serverClueSchema = z.object({
  clueNumber: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  clueText: z
    .string()
    .trim()
    .min(3, "Clue text must be at least 3 characters")
    .max(500, "Clue text must be under 500 characters"),
  expectedAnswer: z.string().trim().max(150).optional(),
});

export const serverQrSettingsSchema = z.object({
  foregroundColor: z
    .string()
    .trim()
    .regex(hexColorRegex, "Invalid foreground hex color")
    .default("#14532d"),
  backgroundColor: z
    .string()
    .trim()
    .regex(hexColorRegex, "Invalid background hex color")
    .default("#ffffff"),
});

export const serverChallengeSchema = z
  .object({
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
        "Unique code must be 4-40 alphanumeric, dash, or underscore characters"
      )
      .optional(),
    isActive: z.preprocess(parseBooleanField, z.boolean()).default(true),
    personName: z
      .string()
      .trim()
      .min(1, "Person's full name is required")
      .max(150, "Person's name must be under 150 characters"),
    personImage: z.string().trim().optional(),
    designation: z.string().trim().max(120).optional().default(""),
    department: z.string().trim().max(120).optional().default(""),
    expectedAnswer: z.string().trim().max(150).optional(),
    clues: z.preprocess(
      parseJsonField,
      z
        .array(serverClueSchema)
        .length(3, "Exactly 3 clues are required")
        .refine(
          (clues) =>
            clues[0]?.clueNumber === 1 &&
            clues[1]?.clueNumber === 2 &&
            clues[2]?.clueNumber === 3,
          "Clues must be numbered 1, 2, and 3 in order"
        )
    ),
    successMessage: z
      .string()
      .trim()
      .min(1, "Success message is required")
      .max(400)
      .default("Congratulations! You found me! 🎉"),
    failureMessage: z
      .string()
      .trim()
      .min(1, "Failure message is required")
      .max(400)
      .default(
        "Better luck next Christmas! Time to pay closer attention to your friends!"
      ),
    allowRetry: z.preprocess(parseBooleanField, z.boolean()).default(false),
    qrSettings: z
      .preprocess(parseJsonField, serverQrSettingsSchema)
      .optional()
      .default({ foregroundColor: "#14532d", backgroundColor: "#ffffff" }),
  })
  .transform((data) => {
    const resolvedExpectedAnswer =
      data.expectedAnswer?.trim() ||
      data.clues[0]?.expectedAnswer?.trim() ||
      data.personName.trim();
    return {
      ...data,
      expectedAnswer: resolvedExpectedAnswer,
      clues: data.clues.map((clue) => ({
        clueNumber: clue.clueNumber,
        clueText: clue.clueText,
        expectedAnswer: clue.expectedAnswer?.trim() || resolvedExpectedAnswer,
      })),
    };
  });

export const serverStatusSchema = z.object({
  isActive: z.boolean(),
});

export const serverAnswerSchema = z.object({
  answer: z
    .string()
    .trim()
    .min(1, "Please enter a name before submitting")
    .max(150, "Answer is too long"),
  clueNumber: z.number().int().min(1).max(3).optional(),
});
