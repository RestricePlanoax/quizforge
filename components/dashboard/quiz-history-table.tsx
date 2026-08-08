import Link from "next/link";
import type { Quiz } from "@prisma/client";
import { ArrowRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { formatDate } from "@/lib/utils";

type QuizWithCount = Quiz & {
  _count: {
    questions: number;
  };
};

function statusVariant(status: string) {
  if (status === "COMPLETED") return "accent" as const;
  if (status === "FAILED") return "outline" as const;
  return "secondary" as const;
}

export function QuizHistoryTable({ quizzes }: { quizzes: QuizWithCount[] }) {
  if (quizzes.length === 0) {
    return (
      <div className="rounded-lg border bg-card p-8 text-center">
        <h3 className="font-semibold">No quizzes yet</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Create your first quiz from a PDF and it will appear here.
        </p>
        <Button className="mt-5" asChild>
          <Link href="/dashboard/new">Create quiz</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="rounded-lg border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Quiz</TableHead>
            <TableHead className="hidden md:table-cell">Source</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="hidden sm:table-cell">Questions</TableHead>
            <TableHead className="hidden lg:table-cell">Created</TableHead>
            <TableHead className="text-right">Open</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {quizzes.map((quiz) => (
            <TableRow key={quiz.id}>
              <TableCell className="font-medium">{quiz.title}</TableCell>
              <TableCell className="hidden max-w-[220px] truncate md:table-cell">
                {quiz.sourceFileName}
              </TableCell>
              <TableCell>
                <Badge variant={statusVariant(quiz.status)}>
                  {quiz.status.toLowerCase()}
                </Badge>
              </TableCell>
              <TableCell className="hidden sm:table-cell">
                {quiz._count.questions}
              </TableCell>
              <TableCell className="hidden lg:table-cell">
                {formatDate(quiz.createdAt)}
              </TableCell>
              <TableCell className="text-right">
                <Button size="sm" variant="ghost" asChild>
                  <Link href={`/dashboard/quiz/${quiz.id}`}>
                    <ArrowRight className="h-4 w-4" />
                    <span className="sr-only">Open quiz</span>
                  </Link>
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
