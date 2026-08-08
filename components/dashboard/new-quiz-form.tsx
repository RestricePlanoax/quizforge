"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, FileText, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";

type UploadedPdf = {
  key: string;
  name: string;
  url: string;
};

export function NewQuizForm() {
  const router = useRouter();
  const [uploadedFile, setUploadedFile] = useState<UploadedPdf | null>(null);
  const [questionCount, setQuestionCount] = useState("10");
  const [isUploading, setIsUploading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  async function uploadPdf(file: File) {
    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData
      });

      const payload = (await response.json()) as UploadedPdf & {
        error?: string;
      };

      if (!response.ok) {
        throw new Error(payload.error ?? "Upload failed.");
      }

      setUploadedFile({
        key: payload.key,
        name: payload.name,
        url: payload.url
      });
      toast.success("PDF uploaded.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Upload failed. Please try again."
      );
    } finally {
      setIsUploading(false);
    }
  }

  async function generateQuiz() {
    if (!uploadedFile) {
      toast.error("Upload a PDF first.");
      return;
    }

    setIsGenerating(true);

    try {
      const response = await fetch("/api/generate-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileKey: uploadedFile.key,
          fileName: uploadedFile.name,
          questionCount: Number(questionCount)
        })
      });

      const payload = (await response.json()) as {
        quizId?: string;
        error?: string;
      };

      if (!response.ok || !payload.quizId) {
        throw new Error(payload.error ?? "Quiz generation failed.");
      }

      toast.success("Quiz generated.");
      router.push(`/dashboard/quiz/${payload.quizId}`);
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Quiz generation failed. Please try again."
      );
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Create a new quiz</CardTitle>
          <CardDescription>
            Upload a readable PDF and choose how many MCQs to generate.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <label className="mb-2 block text-sm font-medium">PDF upload</label>
            <div className="rounded-lg border border-dashed border-input bg-background p-6 text-center">
              <FileText className="mx-auto mb-4 h-10 w-10 text-muted-foreground" />
              <p className="text-sm font-medium">Choose a PDF</p>
              <p className="mb-4 text-sm text-muted-foreground">
                PDF max size is 16MB.
              </p>
              <Input
                accept="application/pdf,.pdf"
                disabled={isUploading || isGenerating}
                type="file"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) {
                    void uploadPdf(file);
                  }
                }}
              />
              {isUploading ? (
                <p className="mt-3 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Uploading PDF
                </p>
              ) : null}
            </div>
          </div>

          {uploadedFile ? (
            <div className="rounded-lg border bg-secondary/50 p-4">
              <div className="flex items-center gap-3">
                <FileText className="h-5 w-5 text-primary" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{uploadedFile.name}</p>
                  <p className="text-xs text-muted-foreground">Ready to generate</p>
                </div>
                <CheckCircle2 className="h-5 w-5 text-primary" />
              </div>
              <Input className="mt-3" value={uploadedFile.url} readOnly />
            </div>
          ) : null}

          <div>
            <label className="mb-2 block text-sm font-medium">
              Number of questions
            </label>
            <Select value={questionCount} onValueChange={setQuestionCount}>
              <SelectTrigger>
                <SelectValue placeholder="Select count" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10 questions</SelectItem>
                <SelectItem value="20">20 questions</SelectItem>
                <SelectItem value="30">30 questions</SelectItem>
                <SelectItem value="50">50 questions</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button
            className="w-full sm:w-auto"
            onClick={generateQuiz}
            disabled={!uploadedFile || isUploading || isGenerating}
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Generating quiz
              </>
            ) : (
              "Generate quiz"
            )}
          </Button>
        </CardContent>
      </Card>

      <Dialog open={isGenerating}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Generating your quiz</DialogTitle>
            <DialogDescription>
              QuizForge is extracting text, building grounded MCQs, and saving
              the finished quiz to your dashboard.
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center gap-3 rounded-lg border bg-secondary p-4 text-sm">
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
            This can take up to a minute for longer PDFs.
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
