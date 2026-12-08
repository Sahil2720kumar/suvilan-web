"use client";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type {
  WaitlistFieldErrors,
  WaitlistFieldName,
  WaitlistFormValues,
} from "../waitlist.types";
import { FormFieldWrapper } from "./form-field-wrapper";

interface CommonFieldsProps {
  values: WaitlistFormValues;
  errors: WaitlistFieldErrors;
  onFieldChange: <K extends WaitlistFieldName>(
    field: K,
    value: WaitlistFormValues[K],
  ) => void;
  disabled?: boolean;
}

export function CommonFields({
  values,
  errors,
  onFieldChange,
  disabled = false,
}: CommonFieldsProps) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <FormFieldWrapper
        id="fullName"
        label="Full name"
        required
        errors={errors.fullName}
      >
        <Input
          id="fullName"
          name="fullName"
          type="text"
          autoComplete="name"
          placeholder="e.g. Aarav Sharma"
          value={values.fullName}
          onChange={(e) => onFieldChange("fullName", e.target.value)}
          disabled={disabled}
          aria-invalid={Boolean(errors.fullName?.length)}
          aria-describedby={errors.fullName?.length ? "fullName-error" : undefined}
        />
      </FormFieldWrapper>

      <FormFieldWrapper
        id="email"
        label="Email address"
        required
        errors={errors.email}
      >
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="e.g. aarav@example.com"
          value={values.email}
          onChange={(e) => onFieldChange("email", e.target.value)}
          disabled={disabled}
          aria-invalid={Boolean(errors.email?.length)}
          aria-describedby={errors.email?.length ? "email-error" : undefined}
        />
      </FormFieldWrapper>

      <FormFieldWrapper
        id="phone"
        label="Phone number"
        required
        hint="Enter a 10-digit mobile number or include country code."
        errors={errors.phone}
      >
        <Input
          id="phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          placeholder="e.g. +91 98765 43210"
          value={values.phone}
          onChange={(e) => onFieldChange("phone", e.target.value)}
          disabled={disabled}
          aria-invalid={Boolean(errors.phone?.length)}
          aria-describedby={errors.phone?.length ? "phone-error" : undefined}
        />
      </FormFieldWrapper>

      <FormFieldWrapper id="city" label="City" required errors={errors.city}>
        <Input
          id="city"
          name="city"
          type="text"
          autoComplete="address-level2"
          placeholder="e.g. Bengaluru"
          value={values.city}
          onChange={(e) => onFieldChange("city", e.target.value)}
          disabled={disabled}
          aria-invalid={Boolean(errors.city?.length)}
          aria-describedby={errors.city?.length ? "city-error" : undefined}
        />
      </FormFieldWrapper>

      <FormFieldWrapper
        id="locality"
        label="Locality / Area"
        errors={errors.locality}
        className="sm:col-span-2"
      >
        <Input
          id="locality"
          name="locality"
          type="text"
          placeholder="e.g. Indiranagar, HSR Layout, Sector 62"
          value={values.locality}
          onChange={(e) => onFieldChange("locality", e.target.value)}
          disabled={disabled}
          aria-invalid={Boolean(errors.locality?.length)}
          aria-describedby={errors.locality?.length ? "locality-error" : undefined}
        />
      </FormFieldWrapper>

      <FormFieldWrapper
        id="message"
        label="Message"
        hint="Share anything specific you'd like Suvilan to help with in your neighbourhood."
        errors={errors.message}
        className="sm:col-span-2"
      >
        <Textarea
          id="message"
          name="message"
          rows={3}
          placeholder="Tell us about your society, service needs, or business..."
          value={values.message}
          onChange={(e) => onFieldChange("message", e.target.value)}
          disabled={disabled}
          aria-invalid={Boolean(errors.message?.length)}
          aria-describedby={errors.message?.length ? "message-error" : undefined}
        />
      </FormFieldWrapper>
    </div>
  );
}
