import { toErrorResponse } from "@/lib/errors";
import { quizIdParamsSchema } from "@/lib/validators";
import { getUserQuizById } from "@/services/quizzes";
import { getOrCreateCurrentUser } from "@/services/users";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = quizIdParamsSchema.parse(await context.params);
    const user = await getOrCreateCurrentUser();
    const quiz = await getUserQuizById(user.id, id);

    return Response.json({ quiz });
  } catch (error) {
    return toErrorResponse(error);
  }
}
