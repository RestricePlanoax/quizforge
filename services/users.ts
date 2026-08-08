import { currentUser } from "@clerk/nextjs/server";

import { AppError } from "@/lib/errors";
import { prisma } from "@/lib/db";

export async function upsertUserFromClerk(params: {
  clerkUserId: string;
  email: string;
}) {
  return prisma.user.upsert({
    where: { clerkUserId: params.clerkUserId },
    update: { email: params.email },
    create: {
      clerkUserId: params.clerkUserId,
      email: params.email
    }
  });
}

export async function getOrCreateCurrentUser() {
  const clerkUser = await currentUser();

  if (!clerkUser) {
    throw new AppError("You must be signed in to continue.", 401);
  }

  const email = clerkUser.emailAddresses[0]?.emailAddress;

  if (!email) {
    throw new AppError("Your account needs a verified email address.", 400);
  }

  return upsertUserFromClerk({
    clerkUserId: clerkUser.id,
    email
  });
}
