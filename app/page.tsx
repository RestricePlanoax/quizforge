import Link from "next/link";
import { SignedIn, SignedOut } from "@clerk/nextjs";
import {
  ArrowRight,
  Brain,
  Check,
  FileText,
  Layers,
  ShieldCheck,
  Sparkles
} from "lucide-react";

import { FeatureCard } from "@/components/landing/feature-card";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function LandingPage() {
  return (
    <main>
      <SiteHeader />

      <section className="border-b">
        <div className="container-padded grid gap-10 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-24">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-sm text-muted-foreground">
              <Sparkles className="h-4 w-4 text-primary" />
              AI quizzes from your own PDFs
            </div>
            <h1 className="max-w-3xl text-4xl font-semibold tracking-normal sm:text-5xl">
              QuizForge turns study material into exam-ready MCQs.
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">
              Upload a PDF, choose the question count, and generate structured
              questions with options, answers, explanations, difficulty, and topics.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <SignedOut>
                <Button size="lg" asChild>
                  <Link href="/sign-up">
                    Generate your first quiz <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </SignedOut>
              <SignedIn>
                <Button size="lg" asChild>
                  <Link href="/dashboard/new">
                    Create a quiz <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </SignedIn>
              <Button size="lg" variant="outline" asChild>
                <Link href="#pricing">View pricing</Link>
              </Button>
            </div>
          </div>

          <div className="rounded-lg border bg-card p-4 shadow-soft">
            <div className="rounded-md border bg-background p-4">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Generated quiz</p>
                  <p className="text-xs text-muted-foreground">Operating Systems.pdf</p>
                </div>
                <span className="rounded-md bg-secondary px-2.5 py-1 text-xs font-medium text-primary">
                  20 questions
                </span>
              </div>
              <div className="space-y-3">
                {[
                  "Which scheduling approach prevents starvation?",
                  "What is the role of a page table?",
                  "Why does deadlock require circular wait?"
                ].map((question, index) => (
                  <div key={question} className="rounded-md border bg-card p-4">
                    <p className="mb-3 text-sm font-medium">
                      {index + 1}. {question}
                    </p>
                    <div className="grid gap-2 text-xs text-muted-foreground sm:grid-cols-2">
                      <span className="rounded border px-2 py-1">A. Concept A</span>
                      <span className="rounded border px-2 py-1">B. Concept B</span>
                      <span className="rounded border border-primary/40 bg-secondary px-2 py-1 text-primary">
                        C. Correct answer
                      </span>
                      <span className="rounded border px-2 py-1">D. Concept D</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-padded py-16" id="features">
        <div className="mb-10 max-w-2xl">
          <p className="text-sm font-semibold uppercase text-primary">Features</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-normal">
            Built for serious quiz generation
          </h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <FeatureCard
            icon={FileText}
            title="PDF ingestion"
            description="Parse uploaded PDFs and clean source text before sending it for generation."
          />
          <FeatureCard
            icon={Brain}
            title="Exam quality"
            description="Prompted for grounded MCQs with explanations, difficulty, and topics."
          />
          <FeatureCard
            icon={Layers}
            title="Quiz history"
            description="Every generated quiz is saved with its source filename and question count."
          />
          <FeatureCard
            icon={ShieldCheck}
            title="Protected workspace"
            description="Clerk authentication keeps each user's dashboard and quizzes private."
          />
        </div>
      </section>

      <section className="border-y bg-card">
        <div className="container-padded py-16">
          <div className="mb-10 max-w-2xl">
            <p className="text-sm font-semibold uppercase text-primary">How it works</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-normal">
              From PDF to quiz in three steps
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              ["Upload", "Add a PDF with readable text."],
              ["Generate", "Select 10, 20, 30, or 50 questions."],
              ["Review", "Inspect, copy, or download your quiz JSON."]
            ].map(([title, body], index) => (
              <div key={title} className="rounded-lg border bg-background p-6">
                <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-md bg-primary text-sm font-semibold text-primary-foreground">
                  {index + 1}
                </div>
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-padded py-16" id="pricing">
        <div className="mb-10 max-w-2xl">
          <p className="text-sm font-semibold uppercase text-primary">Pricing</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-normal">
            Start free, upgrade when your question bank grows
          </h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Free</CardTitle>
              <p className="text-3xl font-semibold">$0</p>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              {["5 quiz credits", "PDF uploads", "Quiz history"].map((item) => (
                <p key={item} className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-primary" /> {item}
                </p>
              ))}
            </CardContent>
          </Card>
          <Card className="border-primary">
            <CardHeader>
              <CardTitle>Pro</CardTitle>
              <p className="text-3xl font-semibold">$19/mo</p>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              {["Higher credits", "50-question quizzes", "Priority generation"].map((item) => (
                <p key={item} className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-primary" /> {item}
                </p>
              ))}
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="border-t bg-foreground text-background">
        <div className="container-padded flex flex-col gap-6 py-14 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-3xl font-semibold tracking-normal">
              Ready to forge your next quiz?
            </h2>
            <p className="mt-2 text-background/75">
              Upload a PDF and get structured MCQs in minutes.
            </p>
          </div>
          <Button size="lg" variant="secondary" asChild>
            <Link href="/dashboard/new">Create quiz</Link>
          </Button>
        </div>
      </section>
    </main>
  );
}
