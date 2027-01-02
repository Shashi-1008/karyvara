import type { ReactNode } from "react";
import { AuthGate } from "@/components/auth-gate";
import { TopNav } from "@/components/top-nav";

export async function PageShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  const { cookies } = await import("next/headers");
  const loggedIn = Boolean((await cookies()).get("karyvara_token")?.value);
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-8 px-6 py-10">
      <header className="text-center">
        <p className="text-xs font-semibold tracking-[0.35em] text-live uppercase">
          Karyvara by TAG
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-paper sm:text-5xl">
          {title}
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-base leading-7 text-muted">{subtitle}</p>
      </header>
      {loggedIn ? (
        <>
          <TopNav />
          {children}
        </>
      ) : (
        <AuthGate />
      )}
      <footer className="pb-4 text-center text-xs text-faint">
        One head. Many minds. Every external action needs the Head&apos;s approval.
      </footer>
    </main>
  );
}
