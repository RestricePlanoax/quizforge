import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import { FileQuestion, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";

export function DashboardHeader() {
  return (
    <header className="border-b bg-background/90 backdrop-blur">
      <div className="container-padded flex h-16 items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <FileQuestion className="h-5 w-5" />
          </span>
          <span>QuizForge</span>
        </Link>
        <div className="flex items-center gap-3">
          <Button size="sm" asChild>
            <Link href="/dashboard/new">
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">New quiz</span>
            </Link>
          </Button>
          <UserButton afterSignOutUrl="/" />
        </div>
      </div>
    </header>
  );
}
