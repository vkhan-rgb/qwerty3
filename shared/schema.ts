import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fullName: text("full_name").notNull(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  role: text("role", { enum: ["user", "admin"] }).notNull().default("user"),
  qrCodeQuota: integer("qr_code_quota").notNull().default(10),
  usedQuota: integer("used_quota").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const qrCodes = pgTable("qr_codes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  destinationUrl: text("destination_url").notNull(),
  shortCode: text("short_code").notNull().unique(),
  category: text("category"),
  logo: text("logo"), // Base64 encoded logo
  
  // Основной паттерн и фон
  dotsColor: text("dots_color").default("#000000"),
  dotsType: text("dots_type", { enum: ["square", "rounded", "classy", "classy-rounded", "extra-rounded", "dots"] }).default("square"),
  backgroundColorSolid: text("background_color_solid").default("#FFFFFF"),
  backgroundGradientType: text("background_gradient_type", { enum: ["linear", "radial"] }),
  backgroundGradientColor1: text("background_gradient_color1"),
  backgroundGradientColor2: text("background_gradient_color2"),
  
  // Внешние узоры глаза (Corner squares)
  cornerSquareColor: text("corner_square_color").default("#000000"),
  cornerSquareType: text("corner_square_type", { enum: ["square", "extra-rounded", "dot"] }).default("square"),
  cornerSquareGradientType: text("corner_square_gradient_type", { enum: ["linear", "radial"] }),
  cornerSquareGradientColor1: text("corner_square_gradient_color1"),
  cornerSquareGradientColor2: text("corner_square_gradient_color2"),
  
  // Внутренние узоры глаза (Corner dots)
  cornerDotColor: text("corner_dot_color").default("#000000"),
  cornerDotType: text("corner_dot_type", { enum: ["square", "dot", "rounded"] }).default("square"),
  cornerDotGradientType: text("corner_dot_gradient_type", { enum: ["linear", "radial"] }),
  cornerDotGradientColor1: text("corner_dot_gradient_color1"),
  cornerDotGradientColor2: text("corner_dot_gradient_color2"),
  
  // Уровень исправления ошибок
  errorCorrectionLevel: text("error_correction_level", { enum: ["L", "M", "Q", "H"] }).default("M"),
  
  // Настройки логотипа
  logoSize: integer("logo_size").default(50), // Размер логотипа в процентах
  logoBackgroundColor: text("logo_background_color").default("#FFFFFF"),
  logoMargin: integer("logo_margin").default(0),
  removeLogoBg: boolean("remove_logo_bg").default(false),
  
  // Дополнительные настройки
  margin: integer("margin").default(0),
  width: integer("width").default(300),
  height: integer("height").default(300),
  
  isActive: boolean("is_active").notNull().default(true),
  scanCount: integer("scan_count").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const scans = pgTable("scans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  qrCodeId: varchar("qr_code_id").notNull().references(() => qrCodes.id, { onDelete: "cascade" }),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  country: text("country"),
  city: text("city"),
  device: text("device"),
  browser: text("browser"),
  os: text("os"),
  referer: text("referer"),
  scannedAt: timestamp("scanned_at").notNull().defaultNow(),
});

export const activationKeys = pgTable("activation_keys", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  keyCode: text("key_code").notNull().unique(),
  qrCodeQuantity: integer("qr_code_quantity").notNull(),
  isUsed: boolean("is_used").notNull().default(false),
  usedBy: varchar("used_by").references(() => users.id),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  usedAt: timestamp("used_at"),
});

export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  message: text("message").notNull(),
  type: text("type", { enum: ["info", "success", "warning", "error"] }).notNull().default("info"),
  isGlobal: boolean("is_global").notNull().default(false), // true for all users, false for specific user
  userId: varchar("user_id").references(() => users.id, { onDelete: "cascade" }), // null if global
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const adminSessions = pgTable("admin_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  adminId: varchar("admin_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  sessionToken: text("session_token").notNull().unique(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  country: text("country"),
  city: text("city"),
  device: text("device"),
  browser: text("browser"),
  os: text("os"),
  isActive: boolean("is_active").notNull().default(true),
  lastActivity: timestamp("last_activity").notNull().defaultNow(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  expiredAt: timestamp("expired_at"),
});

export const adminActivityLog = pgTable("admin_activity_log", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  adminId: varchar("admin_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  sessionId: varchar("session_id").references(() => adminSessions.id, { onDelete: "set null" }),
  action: text("action").notNull(), // login, logout, create_activation_key, delete_user, etc.
  resource: text("resource"), // users, activation_keys, notifications, etc.
  resourceId: varchar("resource_id"), // ID of the affected resource
  details: jsonb("details"), // Additional data about the action
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  qrCodes: many(qrCodes),
  usedActivationKeys: many(activationKeys),
  notifications: many(notifications),
  adminSessions: many(adminSessions),
  adminActivityLogs: many(adminActivityLog),
}));

export const qrCodesRelations = relations(qrCodes, ({ one, many }) => ({
  user: one(users, {
    fields: [qrCodes.userId],
    references: [users.id],
  }),
  scans: many(scans),
}));

export const scansRelations = relations(scans, ({ one }) => ({
  qrCode: one(qrCodes, {
    fields: [scans.qrCodeId],
    references: [qrCodes.id],
  }),
}));

export const activationKeysRelations = relations(activationKeys, ({ one }) => ({
  usedByUser: one(users, {
    fields: [activationKeys.usedBy],
    references: [users.id],
  }),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, {
    fields: [notifications.userId],
    references: [users.id],
  }),
}));

export const adminSessionsRelations = relations(adminSessions, ({ one, many }) => ({
  admin: one(users, {
    fields: [adminSessions.adminId],
    references: [users.id],
  }),
  activityLogs: many(adminActivityLog),
}));

export const adminActivityLogRelations = relations(adminActivityLog, ({ one }) => ({
  admin: one(users, {
    fields: [adminActivityLog.adminId],
    references: [users.id],
  }),
  session: one(adminSessions, {
    fields: [adminActivityLog.sessionId],
    references: [adminSessions.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertQrCodeSchema = createInsertSchema(qrCodes).omit({
  id: true,
  userId: true,
  shortCode: true,
  scanCount: true,
  createdAt: true,
  updatedAt: true,
});

export const insertScanSchema = createInsertSchema(scans).omit({
  id: true,
  scannedAt: true,
});

export const insertActivationKeySchema = createInsertSchema(activationKeys).omit({
  id: true,
  keyCode: true,
  isUsed: true,
  usedBy: true,
  createdAt: true,
  usedAt: true,
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
});

export const insertAdminSessionSchema = createInsertSchema(adminSessions).omit({
  id: true,
  sessionToken: true,
  isActive: true,
  lastActivity: true,
  createdAt: true,
});

export const insertAdminActivityLogSchema = createInsertSchema(adminActivityLog).omit({
  id: true,
  createdAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type QrCode = typeof qrCodes.$inferSelect;
export type InsertQrCode = z.infer<typeof insertQrCodeSchema>;
export type Scan = typeof scans.$inferSelect;
export type InsertScan = z.infer<typeof insertScanSchema>;
export type ActivationKey = typeof activationKeys.$inferSelect;
export type InsertActivationKey = z.infer<typeof insertActivationKeySchema>;
export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type AdminSession = typeof adminSessions.$inferSelect;
export type InsertAdminSession = z.infer<typeof insertAdminSessionSchema>;
export type AdminActivityLog = typeof adminActivityLog.$inferSelect;
export type InsertAdminActivityLog = z.infer<typeof insertAdminActivityLogSchema>;
