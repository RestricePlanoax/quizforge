import OpenAI from "openai";
import { z } from "zod";

import { AppError } from "@/lib/errors";

export const generatedQuestionSchema = z.object({
  question: z.string().min(1),
  options: z.array(z.string().min(1)).length(4),
  correctAnswer: z.number().int().min(0).max(3),
  explanation: z.string().min(1),
  difficulty: z.enum(["Easy", "Medium", "Hard"]),
  topic: z.string().min(1)
});

export const generatedQuizSchema = z.object({
  title: z.string().min(1),
  questions: z.array(generatedQuestionSchema)
});

export type GeneratedQuiz = z.infer<typeof generatedQuizSchema>;

export async function generateQuizFromText(
  content: string,
  questionCount: number
): Promise<GeneratedQuiz> {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new AppError("OpenAI is not configured. Add OPENAI_API_KEY.", 500);
  }

  const openai = new OpenAI({ apiKey, timeout: 50_000, maxRetries: 1 });

  const prompt = `You are an expert exam setter.

Generate exactly ${questionCount} multiple choice questions using ONLY the provided content.

Requirements:
- 4 options
- One correct answer
- Explanation
- Difficulty
- Topic
- Difficulty must be one of: Easy, Medium, Hard

Return JSON only.

Expected format:
{
  "title": "Quiz Title",
  "questions": [
    {
      "question": "...",
      "options": ["...", "...", "...", "..."],
      "correctAnswer": 0,
      "explanation": "...",
      "difficulty": "Medium",
      "topic": "..."
    }
  ]
}

Provided content:
${content}`;

  try {
    const completion = await openai.chat.completions.create(
      {
        model: process.env.OPENAI_MODEL ?? "gpt-4.1-mini",
        temperature: 0.3,
        max_tokens: Number(process.env.OPENAI_MAX_OUTPUT_TOKENS ?? 4000),
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "generated_quiz",
            strict: true,
            schema: {
              type: "object",
              additionalProperties: false,
              required: ["title", "questions"],
              properties: {
                title: { type: "string", minLength: 1 },
                questions: {
                  type: "array",
                  minItems: questionCount,
                  maxItems: questionCount,
                  items: {
                    type: "object",
                    additionalProperties: false,
                    required: [
                      "question",
                      "options",
                      "correctAnswer",
                      "explanation",
                      "difficulty",
                      "topic"
                    ],
                    properties: {
                      question: { type: "string", minLength: 1 },
                      options: {
                        type: "array",
                        minItems: 4,
                        maxItems: 4,
                        items: { type: "string", minLength: 1 }
                      },
                      correctAnswer: {
                        type: "integer",
                        minimum: 0,
                        maximum: 3
                      },
                      explanation: { type: "string", minLength: 1 },
                      difficulty: {
                        type: "string",
                        enum: ["Easy", "Medium", "Hard"]
                      },
                      topic: { type: "string", minLength: 1 }
                    }
                  }
                }
              }
            }
          }
        },
        messages: [
          {
            role: "system",
            content:
              "Return only valid JSON. Do not invent facts that are not present in the source text."
          },
          { role: "user", content: prompt }
        ]
      },
      { signal: AbortSignal.timeout(45_000) }
    );

    const raw = completion.choices[0]?.message.content;
    if (!raw) {
      throw new AppError("OpenAI returned an empty response.", 502);
    }

    const parsed = generatedQuizSchema.parse(JSON.parse(raw));
    if (parsed.questions.length !== questionCount) {
      throw new AppError(
        `OpenAI generated ${parsed.questions.length} questions instead of ${questionCount}. Please try again.`,
        502
      );
    }

    return parsed;
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    if (error instanceof OpenAI.AuthenticationError) {
      throw new AppError(
        "OpenAI rejected the API key. Add a valid OPENAI_API_KEY and restart the dev server.",
        500
      );
    }

    if (error instanceof OpenAI.PermissionDeniedError) {
      throw new AppError(
        "OpenAI access is denied for this key or project. Check the API key permissions.",
        500
      );
    }

    if (error instanceof OpenAI.RateLimitError) {
      throw new AppError(
        "OpenAI rate limit or quota was reached. Check billing/quota and try again.",
        429
      );
    }

    console.error(error);
    throw new AppError("Quiz generation failed. Please try again.", 502);
  }
}
