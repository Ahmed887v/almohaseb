import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { createRouter, authedQuery } from "./middleware";
import {
  findCustomersByUser,
  findCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  createItem,
  deleteItem,
  createPayment,
  deletePayment,
  getUserSummary,
} from "./queries/customers";

export const customerRouter = createRouter({
  // ─── List all customers for logged-in user ───
  list: authedQuery.query(async ({ ctx }) => {
    return findCustomersByUser(ctx.user.id);
  }),

  // ─── Get single customer by ID ───
  getById: authedQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      const customer = await findCustomerById(input.id, ctx.user.id);
      if (!customer) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Customer not found" });
      }
      return customer;
    }),

  // ─── Create customer ───
  create: authedQuery
    .input(
      z.object({
        name: z.string().min(1).max(255),
        phone: z.string().max(50).optional(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return createCustomer({
        userId: ctx.user.id,
        name: input.name,
        phone: input.phone ?? null,
        notes: input.notes ?? null,
      });
    }),

  // ─── Update customer ───
  update: authedQuery
    .input(
      z.object({
        id: z.number(),
        name: z.string().min(1).max(255).optional(),
        phone: z.string().max(50).optional(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;
      const customer = await updateCustomer(id, ctx.user.id, {
        ...data,
        phone: data.phone ?? null,
        notes: data.notes ?? null,
      });
      if (!customer) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Customer not found" });
      }
      return customer;
    }),

  // ─── Delete customer ───
  delete: authedQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      await deleteCustomer(input.id, ctx.user.id);
      return { success: true };
    }),

  // ─── Add item to customer ───
  addItem: authedQuery
    .input(
      z.object({
        customerId: z.number(),
        name: z.string().min(1).max(255),
        price: z.number().positive(),
        date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Verify ownership
      const customer = await findCustomerById(input.customerId, ctx.user.id);
      if (!customer) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Customer not found" });
      }
      return createItem({
        customerId: input.customerId,
        name: input.name,
        price: String(input.price),
        date: input.date,
      });
    }),

  // ─── Delete item ───
  deleteItem: authedQuery
    .input(z.object({ id: z.number(), customerId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const ok = await deleteItem(input.id, input.customerId, ctx.user.id);
      if (!ok) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Item not found" });
      }
      return { success: true };
    }),

  // ─── Add payment to customer ───
  addPayment: authedQuery
    .input(
      z.object({
        customerId: z.number(),
        amount: z.number().positive(),
        date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const customer = await findCustomerById(input.customerId, ctx.user.id);
      if (!customer) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Customer not found" });
      }
      return createPayment({
        customerId: input.customerId,
        amount: String(input.amount),
        date: input.date,
      });
    }),

  // ─── Delete payment ───
  deletePayment: authedQuery
    .input(z.object({ id: z.number(), customerId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const ok = await deletePayment(input.id, input.customerId, ctx.user.id);
      if (!ok) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Payment not found" });
      }
      return { success: true };
    }),

  // ─── Summary stats ───
  summary: authedQuery.query(async ({ ctx }) => {
    return getUserSummary(ctx.user.id);
  }),
});
