"use client";

import { Building2, Check, Home, Store, Wrench } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  WAITLIST_ROLE_OPTIONS,
  type WaitlistRole,
} from "../waitlist.types";

const ROLE_ICONS: Record<WaitlistRole, typeof Home> = {
  resident: Home,
  society_admin: Building2,
  service_provider: Wrench,
  shop_owner: Store,
};

interface RoleSelectorProps {
  value: WaitlistRole | "";
  onChange: (role: WaitlistRole) => void;
  errors?: string[];
  disabled?: boolean;
}

export function RoleSelector({
  value,
  onChange,
  errors,
  disabled = false,
}: RoleSelectorProps) {
  const firstError = errors?.[0];

  return (
    <fieldset
      disabled={disabled}
      aria-invalid={Boolean(firstError)}
      aria-describedby={firstError ? "role-error" : undefined}
      className="space-y-3"
    >
      <legend className="sr-only">Select your role on Suvilan</legend>

      <div className="grid gap-3.5 sm:grid-cols-2">
        {WAITLIST_ROLE_OPTIONS.map((option) => {
          const Icon = ROLE_ICONS[option.value];
          const isSelected = value === option.value;
          const inputId = `waitlist-role-${option.value}`;

          return (
            <label
              key={option.value}
              htmlFor={inputId}
              className={cn(
                "group relative flex cursor-pointer items-start gap-3.5 rounded-2xl border p-4 transition-all",
                "focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50",
                disabled && "cursor-not-allowed opacity-60",
                isSelected
                  ? "border-primary bg-secondary/50 shadow-xs ring-2 ring-primary/20"
                  : firstError
                    ? "border-destructive/60 bg-card hover:border-primary/50"
                    : "border-border bg-card hover:border-primary/40 hover:bg-muted/35",
              )}
            >
              <input
                id={inputId}
                type="radio"
                name="role"
                value={option.value}
                checked={isSelected}
                onChange={() => onChange(option.value)}
                disabled={disabled}
                className="sr-only"
              />

              <span
                className={cn(
                  "flex size-10 shrink-0 items-center justify-center rounded-xl transition-colors",
                  isSelected
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-primary group-hover:bg-primary/15",
                )}
              >
                <Icon className="size-5" aria-hidden="true" />
              </span>

              <span className="min-w-0 flex-1 pr-6">
                <span className="block text-sm font-semibold text-foreground">
                  {option.title}
                </span>
                <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
                  {option.description}
                </span>
              </span>

              <span
                aria-hidden="true"
                className={cn(
                  "absolute top-4 right-4 flex size-5 items-center justify-center rounded-full border transition-colors",
                  isSelected
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background",
                )}
              >
                {isSelected ? <Check className="size-3 stroke-[2.5]" /> : null}
              </span>
            </label>
          );
        })}
      </div>

      {firstError ? (
        <p
          id="role-error"
          role="alert"
          className="text-xs font-medium text-destructive"
        >
          {firstError}
        </p>
      ) : null}
    </fieldset>
  );
}
