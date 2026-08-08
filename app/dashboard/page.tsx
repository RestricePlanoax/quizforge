import Link from "next/link";
import { Plus } from "lucide-react";

import { QuizHistoryTable } from "@/components/dashboard/quiz-history-table";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { listUserQuizzes } from "@/services/quizzes";
import { getOrCreateCurrentUser } from "@/services/users";

export default async function DashboardPage() {
  const user = await getOrCreateCurrentUser();
  const quizzes = await listUserQuizzes(user.id);

  return (
    <main className="container-padded py-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">Welcome back</p>
          <h1 className="text-3xl font-semibold tracking-normal">{user.email}</h1>
        </div>
        <Button asChild>
          <Link href="/dashboard/new">
            <Plus className="h-4 w-4" />
            Create quiz
          </Link>
        </Button>
      </div>

      <div className="mb-8 grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">Plan</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{user.plan}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">Credits</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{user.credits}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">Quizzes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{quizzes.length}</p>
          </CardContent>
        </Card>
      </div>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold tracking-normal">Previous quizzes</h2>
        </div>
        <QuizHistoryTable quizzes={quizzes} />
      </section>
    </main>
  );
}
