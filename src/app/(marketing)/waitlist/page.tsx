import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, ShieldCheck, Sparkles, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ModeToggle } from "@/components/mode-toggle";
import { SuvilanLogo } from "@/components/SuvilanLogo";
import { WaitlistForm } from "@/features/waitlist/components/waitlist-form";

export const metadata: Metadata = {
  title: "Join the Waitlist — Suvilan",
  description:
    "Register for early access to Suvilan as a Resident, Society Admin, Service Provider, or Local Shop Owner.",
};

const WAITLIST_HIGHLIGHTS = [
  {
    icon: CheckCircle2,
    title: "Priority Neighbourhood Launch",
    description:
      "Get notified first when Suvilan opens onboarding in your city and locality.",
  },
  {
    icon: Users,
    title: "Built for Every Role",
    description:
      "Tailored onboarding for residents, society committees, technicians, and local shops.",
  },
  {
    icon: ShieldCheck,
    title: "No Account Required Yet",
    description:
      "This is an early-access waitlist registration only — no passwords or payment needed.",
  },
] as const;

export default function WaitlistPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border/80 bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="Suvilan Home"
          >
            <SuvilanLogo />
          </Link>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              <span>Back to Home</span>
            </Link>
            <ModeToggle />
          </div>
        </div>
      </header>

      <main className="flex-1 py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="space-y-8 lg:sticky lg:top-24 lg:col-span-5">
              <div>
                <Badge
                  variant="secondary"
                  className="mb-4 rounded-full px-3.5 py-1 text-xs font-medium text-primary"
                >
                  <Sparkles className="mr-1 size-3.5" aria-hidden="true" />
                  Early Access Waitlist
                </Badge>

                <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-[2.6rem] lg:leading-[1.15]">
                  Bring <span className="text-primary">Suvilan</span> to Your
                  Neighbourhood
                </h1>

                <p className="mt-4 text-base leading-relaxed text-muted-foreground">
                  Suvilan connects residents, residential society
                  administrators, skilled service providers, and local shop
                  owners on one trusted hyperlocal platform. Join the waitlist
                  to receive early-access updates when we launch near you.
                </p>
              </div>

              <div className="space-y-4">
                {WAITLIST_HIGHLIGHTS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="flex items-start gap-3.5 rounded-2xl border border-border bg-card p-4 shadow-xs"
                    >
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      <div>
                        <h2 className="text-sm font-semibold text-foreground">
                          {item.title}
                        </h2>
                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-7">
              <WaitlistForm />
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-border bg-card py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <p>© 2026 Suvilan. All rights reserved.</p>
          <p>Better Services. Stronger Neighbourhoods. Together.</p>
        </div>
      </footer>
    </div>
  );
}
