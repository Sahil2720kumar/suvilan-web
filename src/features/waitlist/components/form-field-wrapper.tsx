import * as React from "react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface FormFieldWrapperProps {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  errors?: string[];
  className?: string;
  children: React.ReactNode;
}

export function FormFieldWrapper({
  id,
  label,
  required = false,
  hint,
  errors,
  className,
  children,
}: FormFieldWrapperProps) {
  const firstError = errors?.[0];
  const errorId = `${id}-error`;

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={id}>
          <span>{label}</span>
          {required ? (
            <span className="text-destructive" aria-hidden="true">
              *
            </span>
          ) : (
            <span className="text-xs font-normal text-muted-foreground">
              (Optional)
            </span>
          )}
        </Label>
      </div>

      {children}

      {hint && !firstError ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}

      {firstError ? (
        <p
          id={errorId}
          role="alert"
          className="text-xs font-medium text-destructive"
        >
          {firstError}
        </p>
      ) : null}
    </div>
  );
}
