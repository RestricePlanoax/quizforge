import { prisma } from "@/lib/db";
import { AppError } from "@/lib/errors";

/** Minimum seconds between two quiz generations by the same user (shared across all server instances). */
const GENERATION_INTERVAL_SECONDS = Number(process.env.QUIZ_GENERATION_INTERVAL_SECONDS ?? 20);

/**
 * Atomically claims the per-user generation slot. Uses a conditional UPDATE so the check
 * and the write happen in one statement; safe across concurrent requests and serverless instances.
 */
export async function claimGenerationSlot(userId: string) {
  const cutoff = new Date(Date.now() - GENERATION_INTERVAL_SECONDS * 1000);
  const claimed = await prisma.user.updateMany({
    where: {
      id: userId,
      OR: [{ lastGenerationAt: null }, { lastGenerationAt: { lt: cutoff } }]
    },
    data: { lastGenerationAt: new Date() }
  });

  if (claimed.count === 0) {
    throw new AppError(
      `Please wait ${GENERATION_INTERVAL_SECONDS} seconds between quiz generations.`,
      429
    );
  }
}

/** Atomically reserves one credit (only succeeds while credits > 0). */
export async function reserveCredit(userId: string) {
  const reserved = await prisma.user.updateMany({
    where: { id: userId, credits: { gt: 0 } },
    data: { credits: { decrement: 1 } }
  });

  if (reserved.count === 0) {
    throw new AppError("You are out of quiz credits. Upgrade to keep generating.", 402);
  }
}

/** Returns a previously reserved credit (generation failed or produced no new quiz). */
export async function refundCredit(userId: string) {
  await prisma.user.update({
    where: { id: userId },
    data: { credits: { increment: 1 } }
  });
}
