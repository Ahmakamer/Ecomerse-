import { pgTable, text, integer, timestamp, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  username: text("username").unique().notNull(),
  password: text("password").notNull(),
  email: text("email").unique().notNull(),
  isAdmin: boolean("is_admin").default(false),
  isVerifiedSeller: boolean("is_verified_seller").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  profilePhoto: text("profile_photo"),
});

export const categories = pgTable("categories", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull(),
  slug: text("slug").unique().notNull(),
});

export const listings = pgTable("listings", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  price: integer("price").notNull(),
  images: jsonb("images").$type<string[]>().default([]),
  categoryId: integer("category_id").references(() => categories.id),
  userId: integer("user_id").references(() => users.id),
  status: text("status").default("active"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  location: text("location"),
  condition: text("condition"),
  brand: text("brand"),
  model: text("model"),
  subtype: text("subtype"),
  specifications: jsonb("specifications").$type<Record<string, string>>().default({}),
  phoneNumber: text("phone_number"),
  isPremium: boolean("is_premium").default(false),
  premiumTierId: integer("premium_tier_id").references(() => premiumTiers.id),
  premiumExpiresAt: timestamp("premium_expires_at"),
});

export const sellerVerifications = pgTable("seller_verifications", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: integer("user_id").references(() => users.id).notNull(),
  documentImage: text("document_image").notNull(),
  status: text("status").default("pending"),
  rejectionReason: text("rejection_reason"),
  reviewedBy: integer("reviewed_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const premiumTiers = pgTable("premium_tiers", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull(),
  price: integer("price").notNull(),
  durationDays: integer("duration_days").notNull(),
  features: jsonb("features").$type<string[]>().default([]),
  createdAt: timestamp("created_at").defaultNow(),
});

export const premiumPayments = pgTable("premium_payments", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  listingId: integer("listing_id").references(() => listings.id).notNull(),
  userId: integer("user_id").references(() => users.id).notNull(),
  tierId: integer("tier_id").references(() => premiumTiers.id).notNull(),
  paymentProof: text("payment_proof").notNull(),
  status: text("status").default("pending"),
  amount: integer("amount").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  expiresAt: timestamp("expires_at"),
});

export const listingViews = pgTable("listing_views", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  listingId: integer("listing_id").references(() => listings.id).notNull(),
  viewerId: integer("viewer_id").references(() => users.id),
  ipAddress: text("ip_address").notNull(),
  userAgent: text("user_agent"),
  geoLocation: jsonb("geo_location").$type<{
    country?: string;
    city?: string;
    region?: string;
  }>(),
  sessionDuration: integer("session_duration"),
  viewStartTime: timestamp("view_start_time").defaultNow(),
  viewEndTime: timestamp("view_end_time"),
  isReturn: boolean("is_return").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const bookmarks = pgTable("bookmarks", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: integer("user_id").references(() => users.id).notNull(),
  listingId: integer("listing_id").references(() => listings.id).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const messages = pgTable("messages", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  senderId: integer("sender_id").references(() => users.id),
  recipientId: integer("recipient_id").references(() => users.id),
  listingId: integer("listing_id").references(() => listings.id),
  content: text("content").notNull(),
  replyToId: integer("reply_to_id").references(() => messages.id),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users);
export const selectUserSchema = createSelectSchema(users);
export type User = z.infer<typeof selectUserSchema>;
export type InsertUser = z.infer<typeof insertUserSchema>;

export const insertListingSchema = createInsertSchema(listings);
export const selectListingSchema = createSelectSchema(listings);
export type Listing = z.infer<typeof selectListingSchema>;
export type InsertListing = z.infer<typeof insertListingSchema>;

export const insertBookmarkSchema = createInsertSchema(bookmarks);
export const selectBookmarkSchema = createSelectSchema(bookmarks);
export type Bookmark = z.infer<typeof selectBookmarkSchema>;
export type InsertBookmark = z.infer<typeof insertBookmarkSchema>;

export const insertMessageSchema = createInsertSchema(messages);
export const selectMessageSchema = createSelectSchema(messages);
export type Message = z.infer<typeof selectMessageSchema>;
export type InsertMessage = z.infer<typeof insertMessageSchema>;

export const insertListingViewSchema = createInsertSchema(listingViews);
export const insertPremiumTierSchema = createInsertSchema(premiumTiers);
export const selectPremiumTierSchema = createSelectSchema(premiumTiers);
export type PremiumTier = z.infer<typeof selectPremiumTierSchema>;
export type InsertPremiumTier = z.infer<typeof insertPremiumTierSchema>;
export const selectListingViewSchema = createSelectSchema(listingViews);
export type ListingView = z.infer<typeof selectListingViewSchema>;
export type InsertListingView = z.infer<typeof insertListingViewSchema>;

export const insertPremiumPaymentSchema = createInsertSchema(premiumPayments);
export const selectPremiumPaymentSchema = createSelectSchema(premiumPayments);
export type PremiumPayment = z.infer<typeof selectPremiumPaymentSchema>;
export type InsertPremiumPayment = z.infer<typeof insertPremiumPaymentSchema>;

export const insertSellerVerificationSchema = createInsertSchema(sellerVerifications);
export const selectSellerVerificationSchema = createSelectSchema(sellerVerifications);
export type SellerVerification = z.infer<typeof selectSellerVerificationSchema>;
export type InsertSellerVerification = z.infer<typeof insertSellerVerificationSchema>;
