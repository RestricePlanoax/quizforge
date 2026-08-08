import { z } from "zod";

export const questionCountSchema = z.union([
  z.literal(10),
  z.literal(20),
  z.literal(30),
  z.literal(50)
]);

export const quizIdParamsSchema = z.object({
  id: z.string().cuid()
});

export const generateQuizSchema = z.object({
  fileKey: z.string().min(1),
  fileName: z.string().min(1).max(255),
  questionCount: questionCountSchema
});

export const uploadResponseSchema = z.object({
  key: z.string(),
  url: z.string().url(),
  name: z.string()
});
