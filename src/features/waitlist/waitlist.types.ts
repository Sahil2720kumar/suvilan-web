export const WAITLIST_ROLES = [
  "resident",
  "society_admin",
  "service_provider",
  "shop_owner",
] as const;

export type WaitlistRole = (typeof WAITLIST_ROLES)[number];

export interface WaitlistRoleOption {
  value: WaitlistRole;
  title: string;
  description: string;
}

export const WAITLIST_ROLE_OPTIONS: readonly WaitlistRoleOption[] = [
  {
    value: "resident",
    title: "Resident",
    description: "I want to access residential services.",
  },
  {
    value: "society_admin",
    title: "Society Admin",
    description: "I manage a residential society or community.",
  },
  {
    value: "service_provider",
    title: "Service Provider",
    description: "I provide home or residential services.",
  },
  {
    value: "shop_owner",
    title: "Shop Owner",
    description: "I own a local shop or business.",
  },
] as const;

export const SERVICE_CATEGORY_OPTIONS = [
  "Plumbing",
  "Electrical",
  "Home Cleaning",
  "AC & Appliance Care",
  "Pest Control",
  "Carpentry",
  "Painting",
  "Appliance Repair",
  "CCTV & Security",
  "Gardening & Landscaping",
  "Other",
] as const;

export type ServiceCategoryOption = (typeof SERVICE_CATEGORY_OPTIONS)[number];

export const SHOP_CATEGORY_OPTIONS = [
  "Hardware & Plumbing",
  "Electrical & Lighting",
  "Grocery & Daily Needs",
  "Bakery & Dairy",
  "Pharmacy & Wellness",
  "Salon & Personal Care",
  "Stationery & Printing",
  "Home & Kitchen",
  "Other",
] as const;

export type ShopCategoryOption = (typeof SHOP_CATEGORY_OPTIONS)[number];

export type WaitlistActionCode =
  | "SUCCESS"
  | "VALIDATION_ERROR"
  | "DUPLICATE_SUBMISSION"
  | "SUBMISSION_FAILED";

export type WaitlistFieldName =
  | "role"
  | "fullName"
  | "email"
  | "phone"
  | "city"
  | "locality"
  | "societyName"
  | "societySize"
  | "designation"
  | "serviceBusinessName"
  | "serviceCategories"
  | "serviceAreas"
  | "shopName"
  | "businessCategory"
  | "message"
  | "consent";

export type WaitlistFieldErrors = Partial<Record<WaitlistFieldName, string[]>>;

export interface WaitlistActionResult {
  success: boolean;
  message: string;
  code: WaitlistActionCode;
  fieldErrors?: WaitlistFieldErrors;
}

export interface WaitlistFormValues {
  role: WaitlistRole | "";
  fullName: string;
  email: string;
  phone: string;
  city: string;
  locality: string;
  societyName: string;
  societySize: string;
  designation: string;
  serviceBusinessName: string;
  serviceCategories: string[];
  serviceAreas: string[];
  shopName: string;
  businessCategory: string;
  message: string;
  consent: boolean;
}

export const INITIAL_WAITLIST_FORM_VALUES: WaitlistFormValues = {
  role: "",
  fullName: "",
  email: "",
  phone: "",
  city: "",
  locality: "",
  societyName: "",
  societySize: "",
  designation: "",
  serviceBusinessName: "",
  serviceCategories: [],
  serviceAreas: [],
  shopName: "",
  businessCategory: "",
  message: "",
  consent: false,
};
