import { authRouter } from "./auth-router";
import { customerRouter } from "./customer-router";
import { createRouter, publicQuery } from "./middleware";

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  auth: authRouter,
  customer: customerRouter,
});

export type AppRouter = typeof appRouter;
