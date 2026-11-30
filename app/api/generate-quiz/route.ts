import { toErrorResponse } from "@/lib/errors";
import { generateQuizSchema } from "@/lib/validators";
import { claimGenerationSlot, refundCredit, reserveCredit } from "@/services/credits";
import { extractPdfText } from "@/services/pdf";
import { generateQuizFromText } from "@/services/openai";
import { createQuizWithQuestions } from "@/services/quizzes";
import { getStorageProvider, type StorageProviderId } from "@/services/storage";
import { getOwnedUploadedPdf } from "@/services/uploads";
import { getOrCreateCurrentUser } from "@/services/users";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const user = await getOrCreateCurrentUser();

    const payload = generateQuizSchema.parse(await request.json());
    const uploadedPdf = await getOwnedUploadedPdf({
      userId: user.id,
      key: payload.fileKey
    });

    if (uploadedPdf.quiz) {
      return Response.json({ quizId: uploadedPdf.quiz.id });
    }

    // Throttle and reserve a credit atomically BEFORE any model spend.
    await claimGenerationSlot(user.id);
    await reserveCredit(user.id);

    let created = false;
    try {
      const storage = getStorageProvider(uploadedPdf.storageProvider as StorageProviderId);
      const pdfBuffer = await storage.getPdfBuffer(uploadedPdf.key);
      const pdfText = await extractPdfText(pdfBuffer);
      const generatedQuiz = await generateQuizFromText(pdfText, payload.questionCount);

      const quiz = await createQuizWithQuestions({
        userId: user.id,
        uploadedFileId: uploadedPdf.id,
        sourceFileName: uploadedPdf.name,
        generatedQuiz
      });
      created = quiz.created;

      return Response.json({ quizId: quiz.id });
    } finally {
      if (!created) {
        await refundCredit(user.id);
      }
    }
  } catch (error) {
    return toErrorResponse(error);
  }
}
