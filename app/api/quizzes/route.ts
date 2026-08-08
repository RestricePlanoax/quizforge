import { toErrorResponse } from "@/lib/errors";
import { listUserQuizzes } from "@/services/quizzes";
import { getOrCreateCurrentUser } from "@/services/users";

export const runtime = "nodejs";

export async function GET() {
  try {
    const user = await getOrCreateCurrentUser();
    const quizzes = await listUserQuizzes(user.id);

    return Response.json({ quizzes });
  } catch (error) {
    return toErrorResponse(error);
  }
}
