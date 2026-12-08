"use client";

import { useState } from "react";
import { Check, Plus, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
  SERVICE_CATEGORY_OPTIONS,
  SHOP_CATEGORY_OPTIONS,
  type WaitlistFieldErrors,
  type WaitlistFieldName,
  type WaitlistFormValues,
} from "../waitlist.types";
import { FormFieldWrapper } from "./form-field-wrapper";

interface RoleSpecificFieldsProps {
  values: WaitlistFormValues;
  errors: WaitlistFieldErrors;
  onFieldChange: <K extends WaitlistFieldName>(
    field: K,
    value: WaitlistFormValues[K],
  ) => void;
  disabled?: boolean;
}

export function RoleSpecificFields({
  values,
  errors,
  onFieldChange,
  disabled = false,
}: RoleSpecificFieldsProps) {
  const [areaDraft, setAreaDraft] = useState("");

  if (!values.role) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-muted/35 px-4 py-6 text-center text-sm text-muted-foreground">
        Select a role in Step 1 to unlock the tailored details for your
        registration.
      </div>
    );
  }

  const toggleServiceCategory = (category: string) => {
    const exists = values.serviceCategories.includes(category);
    const updated = exists
      ? values.serviceCategories.filter((item) => item !== category)
      : [...values.serviceCategories, category];
    onFieldChange("serviceCategories", updated);
  };

  const commitAreaTokens = (raw: string) => {
    const tokens = raw
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    if (tokens.length === 0) return;

    const existingLower = new Set(
      values.serviceAreas.map((item) => item.toLowerCase()),
    );
    const merged = [...values.serviceAreas];

    for (const token of tokens) {
      if (!existingLower.has(token.toLowerCase())) {
        existingLower.add(token.toLowerCase());
        merged.push(token);
      }
    }

    onFieldChange("serviceAreas", merged);
    setAreaDraft("");
  };

  const removeArea = (areaToRemove: string) => {
    onFieldChange(
      "serviceAreas",
      values.serviceAreas.filter((area) => area !== areaToRemove),
    );
  };

  if (values.role === "resident") {
    return (
      <div className="grid gap-5">
        <FormFieldWrapper
          id="societyName"
          label="Society / Apartment name"
          hint="Helps us notify you when neighbours in your community join."
          errors={errors.societyName}
        >
          <Input
            id="societyName"
            name="societyName"
            type="text"
            placeholder="e.g. Prestige Lakeside Habitat"
            value={values.societyName}
            onChange={(e) => onFieldChange("societyName", e.target.value)}
            disabled={disabled}
            aria-invalid={Boolean(errors.societyName?.length)}
            aria-describedby={
              errors.societyName?.length ? "societyName-error" : undefined
            }
          />
        </FormFieldWrapper>
      </div>
    );
  }

  if (values.role === "society_admin") {
    return (
      <div className="grid gap-5 sm:grid-cols-2">
        <FormFieldWrapper
          id="societyName"
          label="Society name"
          required
          errors={errors.societyName}
          className="sm:col-span-2"
        >
          <Input
            id="societyName"
            name="societyName"
            type="text"
            placeholder="e.g. Brigade Metropolis"
            value={values.societyName}
            onChange={(e) => onFieldChange("societyName", e.target.value)}
            disabled={disabled}
            aria-invalid={Boolean(errors.societyName?.length)}
            aria-describedby={
              errors.societyName?.length ? "societyName-error" : undefined
            }
          />
        </FormFieldWrapper>

        <FormFieldWrapper
          id="societySize"
          label="Approximate number of flats / units"
          required
          errors={errors.societySize}
        >
          <Input
            id="societySize"
            name="societySize"
            type="number"
            inputMode="numeric"
            min={1}
            max={100000}
            step={1}
            placeholder="e.g. 250"
            value={values.societySize}
            onChange={(e) => onFieldChange("societySize", e.target.value)}
            disabled={disabled}
            aria-invalid={Boolean(errors.societySize?.length)}
            aria-describedby={
              errors.societySize?.length ? "societySize-error" : undefined
            }
          />
        </FormFieldWrapper>

        <FormFieldWrapper
          id="designation"
          label="Your designation"
          errors={errors.designation}
        >
          <Input
            id="designation"
            name="designation"
            type="text"
            placeholder="e.g. President, Secretary, MC Member"
            value={values.designation}
            onChange={(e) => onFieldChange("designation", e.target.value)}
            disabled={disabled}
            aria-invalid={Boolean(errors.designation?.length)}
            aria-describedby={
              errors.designation?.length ? "designation-error" : undefined
            }
          />
        </FormFieldWrapper>
      </div>
    );
  }

  if (values.role === "service_provider") {
    return (
      <div className="grid gap-5">
        <FormFieldWrapper
          id="serviceBusinessName"
          label="Business / Provider name"
          required
          errors={errors.serviceBusinessName}
        >
          <Input
            id="serviceBusinessName"
            name="serviceBusinessName"
            type="text"
            placeholder="e.g. Sharma Plumbing & Electricals"
            value={values.serviceBusinessName}
            onChange={(e) =>
              onFieldChange("serviceBusinessName", e.target.value)
            }
            disabled={disabled}
            aria-invalid={Boolean(errors.serviceBusinessName?.length)}
            aria-describedby={
              errors.serviceBusinessName?.length
                ? "serviceBusinessName-error"
                : undefined
            }
          />
        </FormFieldWrapper>

        <FormFieldWrapper
          id="serviceCategories"
          label="Service categories"
          required
          hint="Select all categories you provide."
          errors={errors.serviceCategories}
        >
          <div
            id="serviceCategories"
            role="group"
            aria-label="Service categories"
            aria-describedby={
              errors.serviceCategories?.length
                ? "serviceCategories-error"
                : undefined
            }
            className={cn(
              "flex flex-wrap gap-2 rounded-2xl border bg-muted/25 p-3",
              errors.serviceCategories?.length
                ? "border-destructive"
                : "border-border",
            )}
          >
            {SERVICE_CATEGORY_OPTIONS.map((category) => {
              const selected = values.serviceCategories.includes(category);
              return (
                <button
                  key={category}
                  type="button"
                  disabled={disabled}
                  aria-pressed={selected}
                  onClick={() => toggleServiceCategory(category)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    disabled && "cursor-not-allowed opacity-60",
                    selected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-foreground hover:border-primary/45 hover:bg-secondary/60",
                  )}
                >
                  {selected ? (
                    <Check className="size-3.5 stroke-[2.5]" aria-hidden="true" />
                  ) : null}
                  <span>{category}</span>
                </button>
              );
            })}
          </div>

          {values.serviceCategories.map((category) => (
            <input
              key={category}
              type="hidden"
              name="serviceCategories"
              value={category}
            />
          ))}
        </FormFieldWrapper>

        <FormFieldWrapper
          id="serviceAreasInput"
          label="Service areas / localities served"
          required
          hint="Type an area and press Enter or click Add. You can add multiple areas."
          errors={errors.serviceAreas}
        >
          <div className="space-y-3">
            <div className="flex gap-2">
              <Input
                id="serviceAreasInput"
                name="serviceAreasInput"
                type="text"
                placeholder="e.g. Indiranagar, Koramangala"
                value={areaDraft}
                onChange={(e) => setAreaDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === ",") {
                    e.preventDefault();
                    commitAreaTokens(areaDraft);
                  }
                }}
                onBlur={() => {
                  if (areaDraft.trim()) {
                    commitAreaTokens(areaDraft);
                  }
                }}
                disabled={disabled}
                aria-invalid={Boolean(errors.serviceAreas?.length)}
                aria-describedby={
                  errors.serviceAreas?.length
                    ? "serviceAreasInput-error"
                    : undefined
                }
              />
              <Button
                type="button"
                variant="secondary"
                size="lg"
                disabled={disabled || !areaDraft.trim()}
                onClick={() => commitAreaTokens(areaDraft)}
                className="h-10 shrink-0 rounded-xl px-4"
              >
                <Plus className="size-4" aria-hidden="true" />
                Add
              </Button>
            </div>

            {values.serviceAreas.length > 0 ? (
              <div
                className="flex flex-wrap gap-2"
                aria-label="Selected service areas"
              >
                {values.serviceAreas.map((area) => (
                  <Badge
                    key={area}
                    variant="secondary"
                    className="h-7 gap-1.5 rounded-full border border-primary/20 px-3 text-xs font-medium text-foreground"
                  >
                    <span>{area}</span>
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => removeArea(area)}
                      aria-label={`Remove ${area}`}
                      className="rounded-full p-0.5 text-muted-foreground transition-colors hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <X className="size-3" aria-hidden="true" />
                    </button>
                    <input type="hidden" name="serviceAreas" value={area} />
                  </Badge>
                ))}
              </div>
            ) : null}
          </div>
        </FormFieldWrapper>
      </div>
    );
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <FormFieldWrapper
        id="shopName"
        label="Shop / Business name"
        required
        errors={errors.shopName}
      >
        <Input
          id="shopName"
          name="shopName"
          type="text"
          placeholder="e.g. Sri Lakshmi Hardware & Electricals"
          value={values.shopName}
          onChange={(e) => onFieldChange("shopName", e.target.value)}
          disabled={disabled}
          aria-invalid={Boolean(errors.shopName?.length)}
          aria-describedby={errors.shopName?.length ? "shopName-error" : undefined}
        />
      </FormFieldWrapper>

      <FormFieldWrapper
        id="businessCategory"
        label="Business category"
        required
        errors={errors.businessCategory}
      >
        <Select
          name="businessCategory"
          value={values.businessCategory || null}
          onValueChange={(nextValue) =>
            onFieldChange("businessCategory", nextValue ?? "")
          }
          disabled={disabled}
        >
          <SelectTrigger
            id="businessCategory"
            aria-invalid={Boolean(errors.businessCategory?.length)}
            aria-describedby={
              errors.businessCategory?.length
                ? "businessCategory-error"
                : undefined
            }
          >
            <SelectValue placeholder="Select a category" />
          </SelectTrigger>
          <SelectContent>
            {SHOP_CATEGORY_OPTIONS.map((category) => (
              <SelectItem key={category} value={category}>
                {category}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormFieldWrapper>
    </div>
  );
}
