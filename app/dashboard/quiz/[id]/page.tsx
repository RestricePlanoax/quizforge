import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { QuizActions } from "@/components/quiz/quiz-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getUserQuizById } from "@/services/quizzes";
import { getOrCreateCurrentUser } from "@/services/users";
import { formatDate } from "@/lib/utils";

const optionLabels = ["A", "B", "C", "D"];

function optionValue(
  question: {
    optionA: string;
    optionB: string;
    optionC: string;
    optionD: string;
  },
  index: number
) {
  return [
    question.optionA,
    question.optionB,
    question.optionC,
    question.optionD
  ][index];
}

export default async function QuizDetailsPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getOrCreateCurrentUser();
  const quiz = await getUserQuizById(user.id, id);

  return (
    <main className="container-padded py-8">
      <Button className="mb-6" variant="ghost" asChild>
        <Link href="/dashboard">
          <ArrowLeft className="h-4 w-4" />
          Back to dashboard
        </Link>
      </Button>

      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <Badge variant="accent">{quiz.status.toLowerCase()}</Badge>
            <Badge variant="secondary">{quiz.questions.length} questions</Badge>
          </div>
          <h1 className="text-3xl font-semibold tracking-normal">{quiz.title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Source: {quiz.sourceFileName} • Created {formatDate(quiz.createdAt)}
          </p>
        </div>
        <QuizActions
          quiz={{
            id: quiz.id,
            title: quiz.title,
            sourceFileName: quiz.sourceFileName,
            questions: quiz.questions.map((question) => ({
              question: question.question,
              optionA: question.optionA,
              optionB: question.optionB,
              optionC: question.optionC,
              optionD: question.optionD,
              correctAnswer: question.correctAnswer,
              explanation: question.explanation,
              difficulty: question.difficulty,
              topic: question.topic
            }))
          }}
        />
      </div>

      <div className="space-y-4">
        {quiz.questions.map((question, questionIndex) => (
          <Card key={question.id}>
            <CardHeader>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <CardTitle className="text-lg leading-7">
                  {questionIndex + 1}. {question.question}
                </CardTitle>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <Badge variant="secondary">{question.difficulty}</Badge>
                  <Badge variant="outline">{question.topic}</Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2 md:grid-cols-2">
                {[0, 1, 2, 3].map((optionIndex) => {
                  const isCorrect = optionIndex === question.correctAnswer;

                  return (
                    <div
                      key={optionIndex}
                      className={
                        isCorrect
                          ? "rounded-md border border-primary/50 bg-secondary p-3 text-sm"
                          : "rounded-md border bg-background p-3 text-sm"
                      }
                    >
                      <span className="font-semibold">
                        {optionLabels[optionIndex]}.
                      </span>{" "}
                      {optionValue(question, optionIndex)}
                    </div>
                  );
                })}
              </div>

              <div className="rounded-md border bg-background p-4">
                <p className="text-sm font-semibold">
                  Correct answer: {optionLabels[question.correctAnswer]}
                </p>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {question.explanation}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </main>
  );
}
