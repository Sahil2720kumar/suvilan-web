"use server";

import { createWaitlistSubmission } from "./waitlist.service";
import type { WaitlistActionResult } from "./waitlist.types";
import {
  parseWaitlistFormData,
  toNormalizedWaitlistRecord,
  validateWaitlistPayload,
} from "./waitlist.validation";

export async function submitWaitlistAction(
  _prevState: WaitlistActionResult | null,
  formData: FormData,
): Promise<WaitlistActionResult> {
  if (!(formData instanceof FormData)) {
    return {
      success: false,
      code: "VALIDATION_ERROR",
      message: "Invalid form submission payload.",
    };
  }

  const parsedForm = parseWaitlistFormData(formData);

  if (parsedForm.isBot) {
    return {
      success: false,
      code: "SUBMISSION_FAILED",
      message: "Unable to process submission. Please try again.",
    };
  }

  if (parsedForm.hasUnexpectedFields) {
    return {
      success: false,
      code: "VALIDATION_ERROR",
      message: "Unsupported form fields were included in your submission.",
    };
  }

  const validation = validateWaitlistPayload(parsedForm.payload);

  if (!validation.success) {
    return {
      success: false,
      code: "VALIDATION_ERROR",
      message: "Please review the highlighted fields and try again.",
      fieldErrors: validation.fieldErrors,
    };
  }

  const normalizedRecord = toNormalizedWaitlistRecord(validation.data);

  return createWaitlistSubmission(normalizedRecord);
}
