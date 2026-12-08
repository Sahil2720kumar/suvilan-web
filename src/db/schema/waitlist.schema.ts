import {
  pgTable,
  pgEnum,
  uuid,
  varchar,
  text,
  integer,
  boolean,
  timestamp,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";

// User roles
export const waitlistRoleEnum = pgEnum("waitlist_role", [
  "resident",
  "society_admin",
  "service_provider",
  "shop_owner",
]);

// Waitlist status
export const waitlistStatusEnum = pgEnum("waitlist_status", [
  "pending",
  "contacted",
  "converted",
  "rejected",
]);

export const waitlistSubmissions = pgTable(
  "waitlist_submissions",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    // Common information
    role: waitlistRoleEnum("role").notNull(),

    fullName: varchar("full_name", { length: 120 }).notNull(),

    email: varchar("email", { length: 255 }).notNull(),

    phone: varchar("phone", { length: 20 }).notNull(),

    city: varchar("city", { length: 100 }).notNull(),

    locality: varchar("locality", { length: 150 }),

    // Resident / Society Admin
    societyName: varchar("society_name", { length: 150 }),

    // Society Admin
    societySize: integer("society_size"),

    designation: varchar("designation", { length: 100 }),

    // Service Provider
    serviceBusinessName: varchar("service_business_name", {
      length: 150,
    }),

    serviceCategories: text("service_categories").array(),

    serviceAreas: text("service_areas").array(),

    // Shop Owner
    shopName: varchar("shop_name", { length: 150 }),

    businessCategory: varchar("business_category", {
      length: 100,
    }),

    // Additional information
    message: text("message"),

    consent: boolean("consent").notNull().default(false),

    status: waitlistStatusEnum("status").notNull().default("pending"),

    // Administrative information
    adminNotes: text("admin_notes"),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .notNull()
      .defaultNow(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("waitlist_role_idx").on(table.role),
    index("waitlist_status_idx").on(table.status),
    index("waitlist_created_at_idx").on(table.createdAt),

    // Prevent duplicate submissions for the same role
    uniqueIndex("waitlist_role_email_unique").on(table.role, table.email),

    uniqueIndex("waitlist_role_phone_unique").on(table.role, table.phone),
  ],
);

// Inferred TypeScript types
export type WaitlistSubmission = typeof waitlistSubmissions.$inferSelect;

export type NewWaitlistSubmission = typeof waitlistSubmissions.$inferInsert;
