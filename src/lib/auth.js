import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { MongoClient } from "mongodb";

// Reuse one MongoClient per runtime (dev hot-reload and serverless warm starts)
const globalForMongo = globalThis;
if (!globalForMongo._caterproMongo) {
  globalForMongo._caterproMongo = new MongoClient(process.env.MONGODB_URI || "mongodb://127.0.0.1:27018", {
    maxPoolSize: 10,
  });
}
const client = globalForMongo._caterproMongo;
const db = client.db(process.env.DB_NAME || "caterpro");

const google =
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ? {
        google: {
          clientId: process.env.GOOGLE_CLIENT_ID,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          prompt: "select_account",
        },
      }
    : {};

export const auth = betterAuth({
  appName: "CaterPro",
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: mongodbAdapter(db, { transaction: false }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 64,
    autoSignIn: true,
  },
  socialProviders: google,
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },
  user: {
    additionalFields: {
      // input: false -> users can never set these themselves at sign-up
      role: { type: "string", required: false, defaultValue: "customer", input: false },
      status: { type: "string", required: false, defaultValue: "active", input: false },
      phone: { type: "string", required: false, defaultValue: "" },
      address: { type: "string", required: false, defaultValue: "" },
    },
  },
  databaseHooks: {
    session: {
      create: {
        before: async (session) => {
          const { ObjectId } = await import("mongodb");
          const user = await db
            .collection("user")
            .findOne({ _id: ObjectId.isValid(session.userId) ? new ObjectId(session.userId) : session.userId });
          if (user?.status === "inactive") {
            const { APIError } = await import("better-auth/api");
            throw new APIError("FORBIDDEN", { message: "Your account has been deactivated. Contact support." });
          }
          return { data: session };
        },
      },
    },
  },
  plugins: [
    jwt({
      jwt: {
        expirationTime: "15m",
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role || "customer",
        }),
      },
    }),
    nextCookies(),
  ],
});
