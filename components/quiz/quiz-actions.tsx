"use client";

import { Copy, Download } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

type SerializableQuestion = {
  question: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctAnswer: number;
  explanation: string;
  difficulty: string;
  topic: string;
};

type SerializableQuiz = {
  id: string;
  title: string;
  sourceFileName: string;
  questions: SerializableQuestion[];
};

const labels = ["A", "B", "C", "D"];

function quizToText(quiz: SerializableQuiz) {
  return [
    quiz.title,
    `Source: ${quiz.sourceFileName}`,
    "",
    ...quiz.questions.flatMap((question, index) => [
      `${index + 1}. ${question.question}`,
      `A. ${question.optionA}`,
      `B. ${question.optionB}`,
      `C. ${question.optionC}`,
      `D. ${question.optionD}`,
      `Correct answer: ${labels[question.correctAnswer]}`,
      `Explanation: ${question.explanation}`,
      `Difficulty: ${question.difficulty}`,
      `Topic: ${question.topic}`,
      ""
    ])
  ].join("\n");
}

export function QuizActions({ quiz }: { quiz: SerializableQuiz }) {
  async function copyQuiz() {
    await navigator.clipboard.writeText(quizToText(quiz));
    toast.success("Quiz copied.");
  }

  function downloadJson() {
    const blob = new Blob([JSON.stringify(quiz, null, 2)], {
      type: "application/json"
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${quiz.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    toast.success("JSON downloaded.");
  }

  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <Button variant="outline" onClick={copyQuiz}>
        <Copy className="h-4 w-4" />
        Copy quiz
      </Button>
      <Button variant="outline" onClick={downloadJson}>
        <Download className="h-4 w-4" />
        Download JSON
      </Button>
    </div>
  );
}
