import Link from "next/link";
import { HelpCircle } from "lucide-react";
import { ChristmasBackdrop } from "@/components/challenge/ChristmasBackdrop";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <ChristmasBackdrop>
      <div className="w-full rounded-3xl border border-white/20 bg-white/95 p-7 text-center text-slate-900 shadow-2xl">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <HelpCircle className="h-7 w-7" />
        </div>
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Page Not Found
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          We couldn&apos;t find the Secret Santa page you&apos;re looking for.
        </p>
        <Button asChild className="mt-6 w-full">
          <Link href="/">Back to Home</Link>
        </Button>
      </div>
    </ChristmasBackdrop>
  );
}
