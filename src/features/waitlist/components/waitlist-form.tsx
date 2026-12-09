"use client";

import { useState, useTransition } from "react";
import { AlertCircle, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { submitWaitlistAction } from "../waitlist.actions";
import {
  INITIAL_WAITLIST_FORM_VALUES,
  type WaitlistActionResult,
  type WaitlistFieldErrors,
  type WaitlistFieldName,
  type WaitlistFormValues,
  type WaitlistRole,
} from "../waitlist.types";
import { CommonFields } from "./common-fields";
import { RoleSelector } from "./role-selector";
import { RoleSpecificFields } from "./role-specific-fields";
import {
  WaitlistFeedbackDialog,
  type WaitlistFeedback,
} from "./waitlist-feedback-dialog";

interface SectionHeaderProps {
  step: number;
  title: string;
  description: string;
}

function FormSectionHeader({ step, title, description }: SectionHeaderProps) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
        {step}
      </span>
      <div>
        <h2 className="text-base font-semibold text-foreground sm:text-lg">
          {title}
        </h2>
        <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

interface WaitlistFormProps {
  initialRole?: WaitlistRole | "";
}

export function WaitlistForm({ initialRole = "" }: WaitlistFormProps) {
  const [values, setValues] = useState<WaitlistFormValues>(() => ({
    ...INITIAL_WAITLIST_FORM_VALUES,
    role: initialRole,
  }));
  const [actionResult, setActionResult] = useState<WaitlistActionResult | null>(
    null,
  );

  const [fieldErrors, setFieldErrors] = useState<WaitlistFieldErrors>({});
  const [feedback, setFeedback] = useState<WaitlistFeedback | null>(null);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const clearFieldError = (field: WaitlistFieldName) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleFieldChange = <K extends WaitlistFieldName>(
    field: K,
    value: WaitlistFormValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    clearFieldError(field);
  };

  const handleRoleChange = (role: WaitlistRole) => {
    setValues((prev) => ({ ...prev, role }));
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next.role;
      delete next.societyName;
      delete next.societySize;
      delete next.designation;
      delete next.serviceBusinessName;
      delete next.serviceCategories;
      delete next.serviceAreas;
      delete next.shopName;
      delete next.businessCategory;
      return next;
    });
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isPending) return;

    const formElement = event.currentTarget;
    const formData = new FormData(formElement);
    setIsFeedbackOpen(false);

    startTransition(async () => {
      try {
        const result = await submitWaitlistAction(actionResult, formData);
        setActionResult(result);

        if (result.code === "SUCCESS") {
          setValues(INITIAL_WAITLIST_FORM_VALUES);
          setFieldErrors({});
          formElement.reset();
          setFeedback({ type: "success" });
          setIsFeedbackOpen(true);
          return;
        }

        if (result.code === "DUPLICATE_SUBMISSION") {
          setFieldErrors({});
          setFeedback({ type: "duplicate" });
          setIsFeedbackOpen(true);
          return;
        }

        if (result.code === "VALIDATION_ERROR") {
          const nextFieldErrors = result.fieldErrors ?? {};
          setFieldErrors(nextFieldErrors);
          const hasFieldErrors = Object.keys(nextFieldErrors).length > 0;
          setFeedback({
            type: "error",
            reason: hasFieldErrors ? "validation" : "server",
          });
          setIsFeedbackOpen(true);
          return;
        }

        setFieldErrors(result.fieldErrors ?? {});
        setFeedback({ type: "error", reason: "server" });
        setIsFeedbackOpen(true);
      } catch {
        setFeedback({ type: "error", reason: "server" });
        setIsFeedbackOpen(true);
      }
    });
  };

  const handleTryAgain = () => {
    if (feedback?.type === "error" && feedback.reason === "validation") {
      requestAnimationFrame(() => {
        const firstInvalid = document.querySelector<HTMLElement>(
          '[aria-invalid="true"]',
        );
        firstInvalid?.scrollIntoView({ block: "center" });
      });
    }
  };

  const consentError = fieldErrors.consent?.[0];
  const hasValidationBanner =
    actionResult?.code === "VALIDATION_ERROR" &&
    Object.keys(fieldErrors).length > 0;

  return (
    <div className="space-y-6">
      {hasValidationBanner ? (
        <div
          role="alert"
          aria-live="polite"
          className="flex items-start gap-3 rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-semibold">Check Required Fields</p>
            <p className="text-destructive/90">{actionResult.message}</p>
          </div>
        </div>
      ) : null}

      <form
        onSubmit={handleSubmit}
        noValidate
        aria-busy={isPending}
        className="space-y-8 rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-8 lg:p-10"
      >
        {/* Honeypot field for automated spam filtering */}
        <div className="sr-only" aria-hidden="true">
          <label htmlFor="hpField">Leave this field empty</label>
          <input
            id="hpField"
            name="hpField"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            defaultValue=""
          />
        </div>

        {/* Step 1: Select your role */}
        <section className="space-y-5">
          <FormSectionHeader
            step={1}
            title="Select your role"
            description="Choose the option that best describes how you plan to use Suvilan."
          />
          <RoleSelector
            value={values.role}
            onChange={handleRoleChange}
            errors={fieldErrors.role}
            disabled={isPending}
          />
        </section>

        <hr className="border-border/70" />

        {/* Step 2: Common information */}
        <section className="space-y-5">
          <FormSectionHeader
            step={2}
            title="Your details"
            description="Tell us who you are and which neighbourhood you're in."
          />
          <CommonFields
            values={values}
            errors={fieldErrors}
            onFieldChange={handleFieldChange}
            disabled={isPending}
          />
        </section>

        <hr className="border-border/70" />

        {/* Step 3: Role-specific details */}
        <section className="space-y-5">
          <FormSectionHeader
            step={3}
            title="Role-specific details"
            description="A few tailored details so we can prepare the right early-access onboarding."
          />
          <RoleSpecificFields
            values={values}
            errors={fieldErrors}
            onFieldChange={handleFieldChange}
            disabled={isPending}
          />
        </section>

        <hr className="border-border/70" />

        {/* Step 4: Consent and submission */}
        <section className="space-y-6">
          <FormSectionHeader
            step={4}
            title="Consent & submit"
            description="Confirm your permission for early-access outreach."
          />

          <div className="space-y-2">
            <label
              htmlFor="consent"
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors",
                consentError
                  ? "border-destructive bg-destructive/5"
                  : "border-border bg-muted/30 hover:bg-muted/50",
                isPending && "cursor-not-allowed opacity-60",
              )}
            >
              <Checkbox
                id="consent"
                name="consent"
                value="true"
                checked={values.consent}
                onCheckedChange={(checked) =>
                  handleFieldChange("consent", checked)
                }
                disabled={isPending}
                aria-invalid={Boolean(consentError)}
                aria-describedby={consentError ? "consent-error" : undefined}
                className="mt-0.5"
              />
              <span className="text-sm leading-relaxed text-foreground">
                I agree to be contacted by Suvilan regarding early access,
                product updates, and waitlist information.{" "}
                <span className="text-destructive" aria-hidden="true">
                  *
                </span>
              </span>
            </label>

            {consentError ? (
              <p
                id="consent-error"
                role="alert"
                className="text-xs font-medium text-destructive"
              >
                {consentError}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-foreground">
              Waitlist registration only — no account or payment is required.
            </p>

            <Button
              type="submit"
              size="lg"
              disabled={isPending}
              className="h-12 w-full rounded-full px-8 text-base font-medium shadow-sm sm:w-auto"
            >
              {isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  Submitting...
                </>
              ) : (
                <>
                  Join the Waitlist
                  <ArrowRight className="size-4" aria-hidden="true" />
                </>
              )}
            </Button>
          </div>
        </section>
      </form>

      <WaitlistFeedbackDialog
        open={isFeedbackOpen}
        onOpenChange={setIsFeedbackOpen}
        feedback={feedback}
        onTryAgain={handleTryAgain}
      />
    </div>
  );
}
