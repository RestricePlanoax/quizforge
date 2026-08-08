import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { NewQuizForm } from "@/components/dashboard/new-quiz-form";
import { Button } from "@/components/ui/button";

export default function NewQuizPage() {
  return (
    <main className="container-padded py-8">
      <Button className="mb-6" variant="ghost" asChild>
        <Link href="/dashboard">
          <ArrowLeft className="h-4 w-4" />
          Back to dashboard
        </Link>
      </Button>
      <div className="mx-auto max-w-3xl">
        <NewQuizForm />
      </div>
    </main>
  );
}
