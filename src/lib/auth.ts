import "server-only";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";
import { ObjectId } from "mongodb";
import { db } from "./db";
import { registration } from "./validation";

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } = process.env;

export const auth = betterAuth({
  baseURL: appUrl,
  secret: process.env.BETTER_AUTH_SECRET,
  database: mongodbAdapter(db),

  user: {
    modelName: "users",
    fields: { image: "profileImage" },
    additionalFields: {
      // "input: false" means nobody can send these from the browser.
      role: { type: "string", input: false, defaultValue: "user" },
      sellerStatus: { type: "string", input: false, required: false },
      isBanned: { type: "boolean", input: false, defaultValue: false },
      // Chosen on the register form. The hook below turns it into a role.
      accountType: { type: "string", required: false },
      businessName: { type: "string", required: false },
      businessDescription: { type: "string", required: false },
    },
  },
  session: { modelName: "sessions" },
  account: { modelName: "accounts" },
  verification: { modelName: "verifications" },

  emailAndPassword: { enabled: true, minPasswordLength: 6 },
  socialProviders:
    GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET
      ? { google: { clientId: GOOGLE_CLIENT_ID, clientSecret: GOOGLE_CLIENT_SECRET } }
      : {},
  // Many people can share one mobile network address. The session and token calls run on every page
  // load, so the default limit is too tight. Login still stops password guessing after ten quick tries.
  rateLimit: {
    customRules: {
      "/get-session": false,
      "/token": { window: 60, max: 600 },
      "/sign-in/email": { window: 10, max: 10 },
    },
  },
  // Profile changes go through the Express API, which validates every field.
  disabledPaths: ["/update-user", "/change-password", "/change-email"],

  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-up/email") return;
      const result = registration.safeParse(ctx.body);
      if (!result.success) throw new APIError("BAD_REQUEST", { message: result.error.issues[0]?.message });
    }),
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const sells = user.accountType === "sell";
          return { data: { ...user, role: sells ? "seller" : "user", sellerStatus: sells ? "pending" : null } };
        },
        after: async (user) => {
          if (user.accountType !== "sell") return;
          await db.collection("sellerApplications").insertOne({
            userId: new ObjectId(user.id),
            businessName: user.businessName,
            businessDescription: user.businessDescription,
            nidOrDocument: null,
            status: "pending",
            reviewedBy: null,
            reviewedAt: null,
            createdAt: new Date(),
          });
        },
      },
    },
    session: {
      create: {
        before: async (session) => {
          const user = await db.collection("users").findOne({ _id: new ObjectId(session.userId) });
          if (user?.isBanned) {
            throw new APIError("FORBIDDEN", { message: "This account has been banned. Contact support if this is a mistake." });
          }
        },
      },
    },
  },

  plugins: [
    // Short-lived tokens for the Express API, which checks them against /api/auth/jwks.
    jwt({
      jwt: {
        issuer: appUrl,
        audience: appUrl,
        expirationTime: "15m",
        definePayload: ({ user }) => ({ email: user.email, role: user.role }),
      },
    }),
    nextCookies(),
  ],
});

export type SessionUser = typeof auth.$Infer.Session.user;
