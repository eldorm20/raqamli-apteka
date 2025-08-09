import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, integer, boolean, timestamp, jsonb, time } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  phone: text("phone"),
  address: text("address"),
  role: text("role").notNull().default("client"), // client, pharmacy_owner, pharmacy_admin, pharmacy_seller, super_admin
  isActive: boolean("is_active").notNull().default(true),
  pharmacyId: varchar("pharmacy_id"), // For pharmacy employees
  branchId: varchar("branch_id"), // For employees assigned to specific branches
  employeePermissions: jsonb("employee_permissions"), // Specific permissions for employees
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const pharmacies = pgTable("pharmacies", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  address: text("address").notNull(),
  phone: text("phone").notNull(),
  email: text("email").notNull(),
  licenseNumber: text("license_number").notNull().unique(),
  isApproved: boolean("is_approved").notNull().default(false),
  isActive: boolean("is_active").notNull().default(true),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0.00"),
  deliveryTime: text("delivery_time").default("30-45 min"),
  coordinates: jsonb("coordinates"), // {lat: number, lng: number}
  workingHours: jsonb("working_hours"), // {open: string, close: string, days: string[]}
  ownerId: varchar("owner_id").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const medicines = pgTable("medicines", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  category: text("category").notNull(), // prescription, otc, vitamins, supplements
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  stock: integer("stock").notNull().default(0),
  requiresPrescription: boolean("requires_prescription").notNull().default(false),
  manufacturer: text("manufacturer"),
  dosage: text("dosage"),
  imageUrl: text("image_url"),
  pharmacyId: varchar("pharmacy_id").references(() => pharmacies.id).notNull(),
  isActive: boolean("is_active").notNull().default(true),
  // Real medicines registry data
  regNumber: text("reg_number"), // Registration number from Uzbekistan registry
  blankNumber: text("blank_number"), // Certificate blank number
  country: text("country"), // Country of origin
  customer: text("customer"), // Customer/distributor
  series: text("series"), // Series number
  certDate: text("cert_date"), // Certificate date
  certOrg: text("cert_org"), // Certification organization
  year: text("year"), // Year
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const orders = pgTable("orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  pharmacyId: varchar("pharmacy_id").references(() => pharmacies.id).notNull(),
  status: text("status").notNull().default("pending"), // pending, confirmed, preparing, out_for_delivery, delivered, cancelled
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
  deliveryAddress: text("delivery_address").notNull(),
  deliveryPhone: text("delivery_phone").notNull(),
  paymentMethod: text("payment_method").notNull(), // click, payme, cash
  paymentStatus: text("payment_status").notNull().default("pending"), // pending, paid, failed
  estimatedDelivery: timestamp("estimated_delivery"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const orderItems = pgTable("order_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orderId: varchar("order_id").references(() => orders.id).notNull(),
  medicineId: varchar("medicine_id").references(() => medicines.id).notNull(),
  quantity: integer("quantity").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
});



export const payments = pgTable("payments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orderId: varchar("order_id").references(() => orders.id).notNull(),
  method: text("method").notNull(), // click, payme, cash
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  status: text("status").notNull().default("pending"), // pending, completed, failed
  transactionId: text("transaction_id"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const deliveries = pgTable("deliveries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orderId: varchar("order_id").references(() => orders.id).notNull(),
  courierName: text("courier_name"),
  courierPhone: text("courier_phone"),
  status: text("status").notNull().default("assigned"), // assigned, picked_up, in_transit, delivered
  estimatedTime: timestamp("estimated_time"),
  actualDeliveryTime: timestamp("actual_delivery_time"),
  trackingData: jsonb("tracking_data"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const reviews = pgTable("reviews", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  pharmacyId: varchar("pharmacy_id").references(() => pharmacies.id).notNull(),
  orderId: varchar("order_id").references(() => orders.id),
  rating: integer("rating").notNull(), // 1-5
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Pharmacy branches for multi-location pharmacies
export const pharmacyBranches = pgTable("pharmacy_branches", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  pharmacyId: varchar("pharmacy_id").references(() => pharmacies.id).notNull(),
  name: text("name").notNull(),
  address: text("address").notNull(),
  phone: text("phone").notNull(),
  coordinates: jsonb("coordinates"), // {lat: number, lng: number}
  workingHours: jsonb("working_hours"), // {open: string, close: string, days: string[]}
  managerId: varchar("manager_id").references(() => users.id),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Employee management for pharmacies
export const pharmacyEmployees = pgTable("pharmacy_employees", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  pharmacyId: varchar("pharmacy_id").references(() => pharmacies.id).notNull(),
  branchId: varchar("branch_id").references(() => pharmacyBranches.id),
  position: text("position").notNull(), // pharmacist, cashier, manager, assistant
  salary: decimal("salary", { precision: 10, scale: 2 }),
  hireDate: timestamp("hire_date").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Financial reports for pharmacy analytics
export const financialReports = pgTable("financial_reports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  pharmacyId: varchar("pharmacy_id").references(() => pharmacies.id).notNull(),
  branchId: varchar("branch_id").references(() => pharmacyBranches.id),
  reportType: text("report_type").notNull(), // daily, weekly, monthly, yearly
  reportDate: timestamp("report_date").notNull(),
  totalRevenue: decimal("total_revenue", { precision: 12, scale: 2 }).notNull(),
  totalOrders: integer("total_orders").notNull(),
  topMedicines: jsonb("top_medicines"), // Array of {medicineId, quantity, revenue}
  customerMetrics: jsonb("customer_metrics"), // {new_customers, returning_customers, avg_order_value}
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Communication messages between users
export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  senderId: varchar("sender_id").references(() => users.id).notNull(),
  receiverId: varchar("receiver_id").references(() => users.id).notNull(),
  pharmacyId: varchar("pharmacy_id").references(() => pharmacies.id),
  orderId: varchar("order_id").references(() => orders.id),
  subject: text("subject"),
  content: text("content").notNull(),
  isRead: boolean("is_read").notNull().default(false),
  messageType: text("message_type").default("general"), // general, order_inquiry, support, complaint
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
}).extend({
  password: z.string().min(6, "Password must be at least 6 characters"),
  email: z.string().email("Invalid email address"),
});

export const insertPharmacySchema = createInsertSchema(pharmacies).omit({
  id: true,
  createdAt: true,
  isApproved: true,
  rating: true,
});

export const insertMedicineSchema = createInsertSchema(medicines).omit({
  id: true,
  createdAt: true,
});

export const insertPharmacyBranchSchema = createInsertSchema(pharmacyBranches).omit({
  id: true,
  createdAt: true,
});

export const insertPharmacyEmployeeSchema = createInsertSchema(pharmacyEmployees).omit({
  id: true,
  createdAt: true,
});

export const insertFinancialReportSchema = createInsertSchema(financialReports).omit({
  id: true,
  createdAt: true,
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  createdAt: true,
});

export const insertOrderSchema = createInsertSchema(orders).omit({
  id: true,
  createdAt: true,
  status: true,
  paymentStatus: true,
});

export const insertOrderItemSchema = createInsertSchema(orderItems).omit({
  id: true,
});

export const insertReviewSchema = createInsertSchema(reviews).omit({
  id: true,
  createdAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Pharmacy = typeof pharmacies.$inferSelect;
export type InsertPharmacy = z.infer<typeof insertPharmacySchema>;

export type Medicine = typeof medicines.$inferSelect;
export type InsertMedicine = z.infer<typeof insertMedicineSchema>;

export type Order = typeof orders.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;

export type OrderItem = typeof orderItems.$inferSelect;
export type InsertOrderItem = z.infer<typeof insertOrderItemSchema>;

export type Payment = typeof payments.$inferSelect;
export type Delivery = typeof deliveries.$inferSelect;

export type Review = typeof reviews.$inferSelect;
export type InsertReview = z.infer<typeof insertReviewSchema>;

export type PharmacyBranch = typeof pharmacyBranches.$inferSelect;
export type InsertPharmacyBranch = z.infer<typeof insertPharmacyBranchSchema>;

export type PharmacyEmployee = typeof pharmacyEmployees.$inferSelect;
export type InsertPharmacyEmployee = z.infer<typeof insertPharmacyEmployeeSchema>;

export type FinancialReport = typeof financialReports.$inferSelect;
export type InsertFinancialReport = z.infer<typeof insertFinancialReportSchema>;

export type Message = typeof messages.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;

// Extended types for API responses
export type OrderWithItems = Order & {
  items: (OrderItem & { medicine: Medicine })[];
  pharmacy: Pharmacy;
};

export type PharmacyWithMedicines = Pharmacy & {
  medicines: Medicine[];
  reviewCount: number;
};

export type MedicineWithPharmacy = Medicine & {
  pharmacy: Pharmacy;
};
