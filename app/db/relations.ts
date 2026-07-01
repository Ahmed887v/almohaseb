import { relations } from "drizzle-orm";
import { users, customers, items, payments } from "./schema";

export const usersRelations = relations(users, ({ many }) => ({
  customers: many(customers),
}));

export const customersRelations = relations(customers, ({ one, many }) => ({
  user: one(users, { fields: [customers.userId], references: [users.id] }),
  items: many(items),
  payments: many(payments),
}));

export const itemsRelations = relations(items, ({ one }) => ({
  customer: one(customers, { fields: [items.customerId], references: [customers.id] }),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  customer: one(customers, { fields: [payments.customerId], references: [customers.id] }),
}));
