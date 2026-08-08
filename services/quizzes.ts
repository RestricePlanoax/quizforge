import { prisma } from "@/lib/db";
import { AppError } from "@/lib/errors";
import type { GeneratedQuiz } from "@/services/openai";

export async function listUserQuizzes(userId: string) {
  return prisma.quiz.findMany({
    where: { userId },
    include: {
      _count: {
        select: { questions: true }
      }
    },
    orderBy: { createdAt: "desc" }
  });
}

export async function getUserQuizById(userId: string, quizId: string) {
  const quiz = await prisma.quiz.findFirst({
    where: { id: quizId, userId },
    include: {
      questions: {
        orderBy: { position: "asc" }
      }
    }
  });

  if (!quiz) {
    throw new AppError("Quiz not found.", 404);
  }

  return quiz;
}

export async function createQuizWithQuestions(params: {
  userId: string;
  uploadedFileId: string;
  sourceFileName: string;
  generatedQuiz: GeneratedQuiz;
}) {
  return prisma.$transaction(async (tx) => {
    const existingQuiz = await tx.quiz.findUnique({
      where: { uploadedFileId: params.uploadedFileId },
      select: { id: true }
    });

    if (existingQuiz) {
      return existingQuiz;
    }

    const user = await tx.user.findUnique({
      where: { id: params.userId },
      select: { credits: true }
    });

    if (!user) {
      throw new AppError("User not found.", 404);
    }

    if (user.credits <= 0) {
      throw new AppError("You are out of quiz credits. Upgrade to keep generating.", 402);
    }

    const quiz = await tx.quiz.create({
      data: {
        userId: params.userId,
        uploadedFileId: params.uploadedFileId,
        title: params.generatedQuiz.title,
        sourceFileName: params.sourceFileName,
        status: "COMPLETED",
        questions: {
          create: params.generatedQuiz.questions.map((question, index) => ({
            position: index,
            question: question.question,
            optionA: question.options[0],
            optionB: question.options[1],
            optionC: question.options[2],
            optionD: question.options[3],
            correctAnswer: question.correctAnswer,
            explanation: question.explanation,
            difficulty: question.difficulty,
            topic: question.topic
          }))
        }
      }
    });

    await tx.uploadedFile.update({
      where: { id: params.uploadedFileId },
      data: { usedAt: new Date() }
    });

    await tx.user.update({
      where: { id: params.userId },
      data: { credits: { decrement: 1 } }
    });

    return quiz;
  });
}
