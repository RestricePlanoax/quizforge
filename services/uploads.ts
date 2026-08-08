import { prisma } from "@/lib/db";
import { AppError } from "@/lib/errors";

export async function recordUploadedPdf(params: {
  userId: string;
  storageProvider: string;
  key: string;
  url: string;
  name: string;
  contentType: string;
  size: number;
}) {
  return prisma.uploadedFile.upsert({
    where: { key: params.key },
    update: {
      userId: params.userId,
      storageProvider: params.storageProvider,
      url: params.url,
      name: params.name,
      contentType: params.contentType,
      size: params.size
    },
    create: {
      userId: params.userId,
      storageProvider: params.storageProvider,
      key: params.key,
      url: params.url,
      name: params.name,
      contentType: params.contentType,
      size: params.size
    }
  });
}

export async function getOwnedUploadedPdf(params: {
  userId: string;
  key: string;
}) {
  const upload = await prisma.uploadedFile.findFirst({
    where: {
      userId: params.userId,
      key: params.key
    },
    include: {
      quiz: {
        select: { id: true }
      }
    }
  });

  if (!upload) {
    throw new AppError("Upload not found for this user.", 404);
  }

  if (
    upload.contentType !== "application/pdf" &&
    !upload.name.toLowerCase().endsWith(".pdf")
  ) {
    throw new AppError("Only PDF uploads can be used to generate quizzes.", 400);
  }

  return upload;
}
