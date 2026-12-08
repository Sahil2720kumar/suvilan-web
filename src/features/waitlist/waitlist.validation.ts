import { z } from "zod";
import {
  SERVICE_CATEGORY_OPTIONS,
  SHOP_CATEGORY_OPTIONS,
  WAITLIST_ROLES,
  type WaitlistFieldErrors,
  type WaitlistFieldName,
  type WaitlistRole,
} from "./waitlist.types";

const ALLOWED_FORM_FIELDS = new Set<string>([
  "role",
  "fullName",
  "email",
  "phone",
  "city",
  "locality",
  "societyName",
  "societySize",
  "designation",
  "serviceBusinessName",
  "serviceCategories",
  "serviceAreas",
  "serviceAreasInput",
  "shopName",
  "businessCategory",
  "message",
  "consent",
  "hpField",
]);

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/**
 * Normalizes phone numbers into canonical E.164 format.
 * Supports 10-digit Indian mobile numbers (e.g. 9876543210, 09876543210, +91 98765 43210)
 * as well as international E.164 numbers (+ followed by 8-15 digits).
 */
export function normalizePhone(rawPhone: string): string {
  const cleaned = rawPhone.trim().replace(/[\s\-().]/g, "");

  if (/^[6-9]\d{9}$/.test(cleaned)) {
    return `+91${cleaned}`;
  }

  if (/^0[6-9]\d{9}$/.test(cleaned)) {
    return `+91${cleaned.slice(1)}`;
  }

  if (/^91[6-9]\d{9}$/.test(cleaned)) {
    return `+${cleaned}`;
  }

  return cleaned;
}

const optionalTrimmedString = (maxLength: number, label: string) =>
  z
    .string()
    .trim()
    .max(maxLength, `${label} must be ${maxLength} characters or fewer.`)
    .transform((value) => (value.length === 0 ? null : value))
    .nullable()
    .optional()
    .default(null);

const requiredTrimmedString = (
  minLength: number,
  maxLength: number,
  requiredMessage: string,
  label: string,
) =>
  z
    .string({ error: requiredMessage })
    .trim()
    .min(1, requiredMessage)
    .min(minLength, `${label} must be at least ${minLength} characters.`)
    .max(maxLength, `${label} must be ${maxLength} characters or fewer.`);

const phoneSchema = z
  .string({ error: "Phone number is required." })
  .trim()
  .min(1, "Phone number is required.")
  .transform(normalizePhone)
  .refine((value) => /^\+[1-9]\d{7,14}$/.test(value), {
    message:
      "Enter a valid 10-digit mobile number or international format (e.g. +919876543210).",
  })
  .refine((value) => value.length <= 20, {
    message: "Phone number is too long.",
  });

const commonFieldsShape = {
  fullName: requiredTrimmedString(
    2,
    120,
    "Full name is required.",
    "Full name",
  ),
  email: z
    .string({ error: "Email address is required." })
    .trim()
    .min(1, "Email address is required.")
    .max(255, "Email address must be 255 characters or fewer.")
    .email("Enter a valid email address.")
    .transform((value) => value.toLowerCase()),
  phone: phoneSchema,
  city: requiredTrimmedString(2, 100, "City is required.", "City"),
  locality: optionalTrimmedString(150, "Locality / Area"),
  message: optionalTrimmedString(1000, "Message"),
  consent: z.literal(true, {
    error: "You must agree to be contacted by Suvilan to join the waitlist.",
  }),
};

const residentSchema = z.strictObject({
  role: z.literal("resident"),
  ...commonFieldsShape,
  societyName: optionalTrimmedString(150, "Society name"),
});

const societyAdminSchema = z.strictObject({
  role: z.literal("society_admin"),
  ...commonFieldsShape,
  societyName: requiredTrimmedString(
    2,
    150,
    "Society name is required.",
    "Society name",
  ),
  societySize: z
    .union([z.number(), z.string()])
    .transform((val, ctx) => {
      if (typeof val === "number") {
        return val;
      }
      const trimmed = val.trim();
      if (!trimmed) {
        ctx.addIssue({
          code: "custom",
          message: "Approximate number of flats/units is required.",
        });
        return z.NEVER;
      }
      if (!/^\d+$/.test(trimmed)) {
        ctx.addIssue({
          code: "custom",
          message: "Number of flats/units must be a positive whole number.",
        });
        return z.NEVER;
      }
      return Number.parseInt(trimmed, 10);
    })
    .refine((n) => Number.isInteger(n) && n >= 1, {
      message: "Number of flats/units must be at least 1.",
    })
    .refine((n) => n <= 100000, {
      message: "Number of flats/units must be 100,000 or fewer.",
    }),
  designation: optionalTrimmedString(100, "Designation"),
});

const serviceProviderSchema = z.strictObject({
  role: z.literal("service_provider"),
  ...commonFieldsShape,
  serviceBusinessName: requiredTrimmedString(
    2,
    150,
    "Business / provider name is required.",
    "Business / provider name",
  ),
  serviceCategories: z
    .array(
      z.enum(SERVICE_CATEGORY_OPTIONS, {
        error: "Select valid service categories.",
      }),
      { error: "Select at least one service category." },
    )
    .transform((items) => Array.from(new Set(items)))
    .refine((items) => items.length >= 1, {
      message: "Select at least one service category.",
    }),
  serviceAreas: z
    .array(
      z
        .string()
        .trim()
        .min(1, "Service area cannot be empty.")
        .max(150, "Each service area must be 150 characters or fewer."),
      { error: "Add at least one service area or locality served." },
    )
    .transform((items) =>
      Array.from(new Set(items.map((item) => item.trim()).filter(Boolean))),
    )
    .refine((items) => items.length >= 1, {
      message: "Add at least one service area or locality served.",
    })
    .refine((items) => items.length <= 30, {
      message: "You can add up to 30 service areas.",
    }),
});

const shopOwnerSchema = z.strictObject({
  role: z.literal("shop_owner"),
  ...commonFieldsShape,
  shopName: requiredTrimmedString(
    2,
    150,
    "Shop / business name is required.",
    "Shop / business name",
  ),
  businessCategory: z.enum(SHOP_CATEGORY_OPTIONS, {
    error: "Select a valid business category.",
  }),
});

export const waitlistSubmissionSchema = z.discriminatedUnion("role", [
  residentSchema,
  societyAdminSchema,
  serviceProviderSchema,
  shopOwnerSchema,
]);

export type ValidatedWaitlistInput = z.infer<typeof waitlistSubmissionSchema>;

export interface NormalizedWaitlistRecord {
  role: WaitlistRole;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  locality: string | null;
  societyName: string | null;
  societySize: number | null;
  designation: string | null;
  serviceBusinessName: string | null;
  serviceCategories: string[] | null;
  serviceAreas: string[] | null;
  shopName: string | null;
  businessCategory: string | null;
  message: string | null;
  consent: boolean;
}

/**
 * Projects validated input onto the exact database column shape,
 * ensuring fields belonging to other roles are always nulled out.
 */
export function toNormalizedWaitlistRecord(
  data: ValidatedWaitlistInput,
): NormalizedWaitlistRecord {
  const base: NormalizedWaitlistRecord = {
    role: data.role,
    fullName: data.fullName,
    email: data.email,
    phone: data.phone,
    city: data.city,
    locality: data.locality,
    societyName: null,
    societySize: null,
    designation: null,
    serviceBusinessName: null,
    serviceCategories: null,
    serviceAreas: null,
    shopName: null,
    businessCategory: null,
    message: data.message,
    consent: data.consent,
  };

  switch (data.role) {
    case "resident":
      return {
        ...base,
        societyName: data.societyName,
      };
    case "society_admin":
      return {
        ...base,
        societyName: data.societyName,
        societySize: data.societySize,
        designation: data.designation,
      };
    case "service_provider":
      return {
        ...base,
        serviceBusinessName: data.serviceBusinessName,
        serviceCategories: data.serviceCategories,
        serviceAreas: data.serviceAreas,
      };
    case "shop_owner":
      return {
        ...base,
        shopName: data.shopName,
        businessCategory: data.businessCategory,
      };
  }
}

function getStringField(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function getArrayField(formData: FormData, name: string): string[] {
  return formData
    .getAll(name)
    .filter((entry): entry is string => typeof entry === "string")
    .map((entry) => entry.trim())
    .filter(Boolean);
}

export interface ParsedFormDataResult {
  isBot: boolean;
  hasUnexpectedFields: boolean;
  payload: Record<string, unknown>;
}

/**
 * Extracts and structures raw FormData into a role-scoped object for Zod validation.
 * Next.js internal $ACTION_* keys are ignored; any unknown user fields are flagged.
 */
export function parseWaitlistFormData(formData: FormData): ParsedFormDataResult {
  const hasUnexpectedFields = Array.from(formData.keys()).some(
    (key) => !key.startsWith("$ACTION_") && !ALLOWED_FORM_FIELDS.has(key),
  );

  const hpField = getStringField(formData, "hpField").trim();
  if (hpField.length > 0) {
    return { isBot: true, hasUnexpectedFields, payload: {} };
  }

  const rawRole = getStringField(formData, "role").trim();
  const consentRaw = formData.get("consent");
  const consent = consentRaw === "true" || consentRaw === "on";

  const common = {
    role: rawRole,
    fullName: getStringField(formData, "fullName"),
    email: getStringField(formData, "email"),
    phone: getStringField(formData, "phone"),
    city: getStringField(formData, "city"),
    locality: getStringField(formData, "locality"),
    message: getStringField(formData, "message"),
    consent,
  };

  if (rawRole === "resident") {
    return {
      isBot: false,
      hasUnexpectedFields,
      payload: {
        ...common,
        societyName: getStringField(formData, "societyName"),
      },
    };
  }

  if (rawRole === "society_admin") {
    return {
      isBot: false,
      hasUnexpectedFields,
      payload: {
        ...common,
        societyName: getStringField(formData, "societyName"),
        societySize: getStringField(formData, "societySize"),
        designation: getStringField(formData, "designation"),
      },
    };
  }

  if (rawRole === "service_provider") {
    const areaTokens = getArrayField(formData, "serviceAreas");
    const pendingAreaText = getStringField(formData, "serviceAreasInput").trim();
    const splitPendingAreas = pendingAreaText
      ? pendingAreaText
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean)
      : [];

    return {
      isBot: false,
      hasUnexpectedFields,
      payload: {
        ...common,
        serviceBusinessName: getStringField(formData, "serviceBusinessName"),
        serviceCategories: getArrayField(formData, "serviceCategories"),
        serviceAreas: [...areaTokens, ...splitPendingAreas],
      },
    };
  }

  if (rawRole === "shop_owner") {
    return {
      isBot: false,
      hasUnexpectedFields,
      payload: {
        ...common,
        shopName: getStringField(formData, "shopName"),
        businessCategory: getStringField(formData, "businessCategory"),
      },
    };
  }

  return {
    isBot: false,
    hasUnexpectedFields,
    payload: common,
  };
}

export function extractFieldErrors(error: z.ZodError): WaitlistFieldErrors {
  const fieldErrors: WaitlistFieldErrors = {};

  for (const issue of error.issues) {
    const firstKey = issue.path[0];
    const fieldName: WaitlistFieldName | undefined =
      typeof firstKey === "string"
        ? (firstKey as WaitlistFieldName)
        : issue.code === "invalid_union"
          ? "role"
          : undefined;

    if (!fieldName) continue;

    if (!fieldErrors[fieldName]) {
      fieldErrors[fieldName] = [];
    }

    const msg =
      fieldName === "role"
        ? "Please select a valid role to continue."
        : issue.message;

    if (!fieldErrors[fieldName].includes(msg)) {
      fieldErrors[fieldName].push(msg);
    }
  }

  return fieldErrors;
}

const commonOnlySchema = z.object(commonFieldsShape);

export function validateWaitlistPayload(
  payload: Record<string, unknown>,
):
  | { success: true; data: ValidatedWaitlistInput }
  | { success: false; fieldErrors: WaitlistFieldErrors } {
  const roleValue = typeof payload.role === "string" ? payload.role : "";
  const isKnownRole = (WAITLIST_ROLES as readonly string[]).includes(roleValue);

  if (!isKnownRole) {
    const commonResult = commonOnlySchema.safeParse(payload);
    const fieldErrors: WaitlistFieldErrors = commonResult.success
      ? {}
      : extractFieldErrors(commonResult.error);
    fieldErrors.role = ["Please select a valid role to continue."];
    return { success: false, fieldErrors };
  }

  const parsed = waitlistSubmissionSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      success: false,
      fieldErrors: extractFieldErrors(parsed.error),
    };
  }

  return { success: true, data: parsed.data };
}
