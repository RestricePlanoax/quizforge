"use server";

import { getOrCreateCurrentUser } from "@/services/users";
import { listUserQuizzes } from "@/services/quizzes";

export async function getCurrentUserQuizzes() {
  const user = await getOrCreateCurrentUser();
  return listUserQuizzes(user.id);
}
