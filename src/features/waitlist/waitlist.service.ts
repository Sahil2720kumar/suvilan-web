import { and, eq, or } from "drizzle-orm";
import { db } from "@/db";
import { waitlistSubmissions } from "@/db/schema/waitlist.schema";
import type { WaitlistActionResult } from "./waitlist.types";
import type { NormalizedWaitlistRecord } from "./waitlist.validation";

function isUniqueConstraintViolation(error: unknown): boolean {
  let current: unknown = error;
  for (let depth = 0; depth < 4 && current && typeof current === "object"; depth += 1) {
    const record = current as { code?: unknown; cause?: unknown };
    if (record.code === "23505") {
      return true;
    }
    current = record.cause;
  }
  return false;
}

const DUPLICATE_MESSAGE =
  "You're already registered on the Suvilan waitlist for this role with this email or phone number.";

export async function createWaitlistSubmission(
  record: NormalizedWaitlistRecord,
): Promise<WaitlistActionResult> {
  try {
    const existing = await db
      .select({ id: waitlistSubmissions.id })
      .from(waitlistSubmissions)
      .where(
        and(
          eq(waitlistSubmissions.role, record.role),
          or(
            eq(waitlistSubmissions.email, record.email),
            eq(waitlistSubmissions.phone, record.phone),
          ),
        ),
      )
      .limit(1);

    if (existing.length > 0) {
      return {
        success: false,
        code: "DUPLICATE_SUBMISSION",
        message: DUPLICATE_MESSAGE,
      };
    }

    await db
      .insert(waitlistSubmissions)
      .values({
        role: record.role,
        fullName: record.fullName,
        email: record.email,
        phone: record.phone,
        city: record.city,
        locality: record.locality,
        societyName: record.societyName,
        societySize: record.societySize,
        designation: record.designation,
        serviceBusinessName: record.serviceBusinessName,
        serviceCategories: record.serviceCategories,
        serviceAreas: record.serviceAreas,
        shopName: record.shopName,
        businessCategory: record.businessCategory,
        message: record.message,
        consent: record.consent,
      })
      .returning({ id: waitlistSubmissions.id });

    return {
      success: true,
      code: "SUCCESS",
      message:
        "You're on the Suvilan waitlist! We'll reach out with early access updates soon.",
    };
  } catch (error) {
    if (isUniqueConstraintViolation(error)) {
      return {
        success: false,
        code: "DUPLICATE_SUBMISSION",
        message: DUPLICATE_MESSAGE,
      };
    }

    // Avoid logging personal details or database credentials
    console.error("[waitlist] Failed to persist waitlist submission.");

    return {
      success: false,
      code: "SUBMISSION_FAILED",
      message:
        "We couldn't complete your registration right now. Please try again in a moment.",
    };
  }
}
