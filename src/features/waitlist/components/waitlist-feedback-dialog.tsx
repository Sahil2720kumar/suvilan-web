"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  UserCheck,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export type WaitlistFeedback =
  | { type: "success" }
  | { type: "duplicate" }
  | { type: "error"; reason?: "validation" | "server" };

interface WaitlistFeedbackDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  feedback: WaitlistFeedback | null;
  onTryAgain?: () => void;
}

interface FeedbackContentConfig {
  badgeLabel: string;
  badgeClassName: string;
  iconWrapperClassName: string;
  iconClassName: string;
  Icon: LucideIcon;
  title: string;
  description: string;
  supportingMessage: string;
}

function getFeedbackConfig(feedback: WaitlistFeedback): FeedbackContentConfig {
  switch (feedback.type) {
    case "success":
      return {
        badgeLabel: "Success",
        badgeClassName:
          "border-success/30 bg-success/15 text-success dark:bg-success/20",
        iconWrapperClassName:
          "bg-success/12 ring-1 ring-success/25 dark:bg-success/15",
        iconClassName: "text-success",
        Icon: CheckCircle2,
        title: "You're on the list!",
        description:
          "Your waitlist application has been submitted successfully. Thank you for your interest in Suvilan!",
        supportingMessage:
          "We're excited to have you with us. Our team will reach out when early access becomes available.",
      };

    case "duplicate":
      return {
        badgeLabel: "Already submitted",
        badgeClassName:
          "border-primary/25 bg-primary/10 text-primary dark:bg-primary/15",
        iconWrapperClassName:
          "bg-primary/10 ring-1 ring-primary/20 dark:bg-primary/15",
        iconClassName: "text-primary",
        Icon: UserCheck,
        title: "You're already on the list!",
        description:
          "It looks like you've already submitted a waitlist application with these details.",
        supportingMessage:
          "Thank you for your interest in Suvilan. You don't need to submit the form again. Our team will reach out when early access becomes available.",
      };

    case "error":
      if (feedback.reason === "validation") {
        return {
          badgeLabel: "Error",
          badgeClassName:
            "border-destructive/30 bg-destructive/10 text-destructive dark:bg-destructive/20",
          iconWrapperClassName:
            "bg-destructive/10 ring-1 ring-destructive/25 dark:bg-destructive/15",
          iconClassName: "text-destructive",
          Icon: AlertCircle,
          title: "Please check your details",
          description:
            "We couldn't submit your waitlist application because some required fields need attention.",
          supportingMessage:
            "Please review the highlighted fields in the form and try again.",
        };
      }

      return {
        badgeLabel: "Error",
        badgeClassName:
          "border-destructive/30 bg-destructive/10 text-destructive dark:bg-destructive/20",
        iconWrapperClassName:
          "bg-destructive/10 ring-1 ring-destructive/25 dark:bg-destructive/15",
        iconClassName: "text-destructive",
        Icon: AlertCircle,
        title: "Something went wrong!",
        description:
          "We couldn't submit your waitlist application right now.",
        supportingMessage:
          "Please check your internet connection and try again. If the problem continues, please try again later.",
      };
  }
}

export function WaitlistFeedbackDialog({
  open,
  onOpenChange,
  feedback,
  onTryAgain,
}: WaitlistFeedbackDialogProps) {
  const prefersReducedMotion = useReducedMotion();

  if (!feedback) {
    return null;
  }

  const config = getFeedbackConfig(feedback);
  const { Icon } = config;

  const handleTryAgain = () => {
    onOpenChange(false);
    onTryAgain?.();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        disableDefaultAnimation
        className="max-w-md rounded-3xl p-6 shadow-xl sm:p-8"
        render={
          <motion.div
            initial={
              prefersReducedMotion
                ? false
                : { opacity: 0, scale: 0.96, y: 8 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.22, ease: [0.22, 1, 0.36, 1] }
            }
          />
        }
      >
        <div className="flex flex-col items-center text-center">
          <div
            className={cn(
              "mb-4 flex size-14 items-center justify-center rounded-2xl",
              config.iconWrapperClassName,
            )}
          >
            <Icon
              className={cn("size-7", config.iconClassName)}
              aria-hidden="true"
            />
          </div>

          <Badge
            variant="outline"
            className={cn(
              "mb-3 h-6 rounded-full px-3 text-xs font-semibold",
              config.badgeClassName,
            )}
          >
            {config.badgeLabel}
          </Badge>

          <DialogHeader className="items-center text-center sm:text-center">
            <DialogTitle className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              {config.title}
            </DialogTitle>
            <DialogDescription className="mt-1 max-w-sm text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
              {config.description}
            </DialogDescription>
          </DialogHeader>

          <div className="mt-4 w-full rounded-2xl border border-border/80 bg-muted/45 px-4 py-3 text-xs leading-relaxed text-muted-foreground sm:text-sm">
            {config.supportingMessage}
          </div>
        </div>

        <DialogFooter className="mt-2 flex-col-reverse gap-2.5 sm:flex-row sm:justify-center">
          {feedback.type === "success" ? (
            <Button
              size="lg"
              className="h-11 w-full rounded-full px-6 text-sm font-medium shadow-xs sm:w-auto sm:min-w-44"
              nativeButton={false}
              render={<Link href="/" />}
              onClick={() => onOpenChange(false)}
            >
              Back to Home
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          ) : null}

          {feedback.type === "duplicate" ? (
            <Button
              type="button"
              size="lg"
              className="h-11 w-full rounded-full px-6 text-sm font-medium shadow-xs sm:w-auto sm:min-w-40"
              onClick={() => onOpenChange(false)}
            >
              Got it
            </Button>
          ) : null}

          {feedback.type === "error" ? (
            <>
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="h-11 w-full rounded-full px-6 text-sm font-medium sm:w-auto sm:min-w-28"
                onClick={() => onOpenChange(false)}
              >
                Close
              </Button>
              <Button
                type="button"
                size="lg"
                className="h-11 w-full rounded-full px-6 text-sm font-medium shadow-xs sm:w-auto sm:min-w-32"
                onClick={handleTryAgain}
              >
                Try Again
              </Button>
            </>
          ) : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
