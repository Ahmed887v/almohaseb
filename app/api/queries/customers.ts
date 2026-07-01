import { eq, and, sql } from "drizzle-orm";
import { getDb } from "./connection";
import * as schema from "@db/schema";
import type { InsertCustomer, InsertItem, InsertPayment } from "@db/schema";

// ─── Customers ───

export async function findCustomersByUser(userId: number) {
  const db = getDb();
  const rows = await db.query.customers.findMany({
    where: eq(schema.customers.userId, userId),
    with: {
      items: true,
      payments: true,
    },
    orderBy: [schema.customers.name],
  });
  return rows;
}

export async function findCustomerById(id: number, userId: number) {
  const db = getDb();
  const row = await db.query.customers.findFirst({
    where: and(eq(schema.customers.id, id), eq(schema.customers.userId, userId)),
    with: {
      items: true,
      payments: true,
    },
  });
  return row ?? null;
}

export async function createCustomer(data: InsertCustomer) {
  const db = getDb();
  const [{ id }] = await db.insert(schema.customers).values(data).$returningId();
  const row = await db.query.customers.findFirst({
    where: eq(schema.customers.id, id),
    with: { items: true, payments: true },
  });
  return row!;
}

export async function updateCustomer(id: number, userId: number, data: Partial<InsertCustomer>) {
  const db = getDb();
  await db
    .update(schema.customers)
    .set(data)
    .where(and(eq(schema.customers.id, id), eq(schema.customers.userId, userId)));

  const row = await db.query.customers.findFirst({
    where: eq(schema.customers.id, id),
    with: { items: true, payments: true },
  });
  return row ?? null;
}

export async function deleteCustomer(id: number, userId: number) {
  const db = getDb();
  await db
    .delete(schema.customers)
    .where(and(eq(schema.customers.id, id), eq(schema.customers.userId, userId)));
}

// ─── Items ───

export async function createItem(data: InsertItem) {
  const db = getDb();
  const [{ id }] = await db.insert(schema.items).values(data).$returningId();
  return db.query.items.findFirst({ where: eq(schema.items.id, id) });
}

export async function deleteItem(id: number, customerId: number, userId: number) {
  const db = getDb();
  // Verify ownership via customer
  const customer = await db.query.customers.findFirst({
    where: and(eq(schema.customers.id, customerId), eq(schema.customers.userId, userId)),
  });
  if (!customer) return false;

  await db.delete(schema.items).where(eq(schema.items.id, id));
  return true;
}

// ─── Payments ───

export async function createPayment(data: InsertPayment) {
  const db = getDb();
  const [{ id }] = await db.insert(schema.payments).values(data).$returningId();
  return db.query.payments.findFirst({ where: eq(schema.payments.id, id) });
}

export async function deletePayment(id: number, customerId: number, userId: number) {
  const db = getDb();
  const customer = await db.query.customers.findFirst({
    where: and(eq(schema.customers.id, customerId), eq(schema.customers.userId, userId)),
  });
  if (!customer) return false;

  await db.delete(schema.payments).where(eq(schema.payments.id, id));
  return true;
}

// ─── Summary ───

export async function getUserSummary(userId: number) {
  const db = getDb();

  const result = await db
    .select({
      totalDebt: sql<number>`COALESCE(SUM(${schema.items.price}), 0)`,
      totalPaid: sql<number>`COALESCE(SUM(${schema.payments.amount}), 0)`,
      customerCount: sql<number>`COUNT(DISTINCT ${schema.customers.id})`,
      itemCount: sql<number>`COUNT(DISTINCT ${schema.items.id})`,
      paymentCount: sql<number>`COUNT(DISTINCT ${schema.payments.id})`,
    })
    .from(schema.customers)
    .leftJoin(schema.items, eq(schema.customers.id, schema.items.customerId))
    .leftJoin(schema.payments, eq(schema.customers.id, schema.payments.customerId))
    .where(eq(schema.customers.userId, userId));

  return result[0] ?? { totalDebt: 0, totalPaid: 0, customerCount: 0, itemCount: 0, paymentCount: 0 };
}
