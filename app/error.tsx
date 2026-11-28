"use client";

import Link from "next/link";
import { useEffect } from "react";
import { LogoMark } from "@/components/site/Logo";
import { buttonClass } from "@/components/site/ui";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-4 py-16 text-center">
      <LogoMark size={40} />
      <p className="text-label mt-8 flex items-center gap-2 text-slate">
        <span aria-hidden className="inline-block size-2 rounded-full bg-amber" />
        Error{error.digest ? ` · ${error.digest}` : ""}
      </p>
      <h1 className="text-h2 mt-4 text-white">Something went wrong.</h1>
      <p className="mt-4 max-w-[440px] text-body">
        This page hit an unexpected error. Try again, and if it keeps happening, email hello@arbynex.com.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <button type="button" onClick={() => reset()} className={buttonClass("primary")}>
          Try again
        </button>
        <Link href="/" className={buttonClass("secondary")}>
          Back to home
        </Link>
      </div>
    </main>
  );
}
