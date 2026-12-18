// Usage: node --env-file=.env.local scripts/set-password.mjs <email> <newPassword>
import { MongoClient } from "mongodb";
import { hashPassword } from "better-auth/crypto";

const [email, password] = process.argv.slice(2);
if (!email || !password || password.length < 8) {
  console.error("Usage: set-password.mjs <email> <newPassword (8+ chars)>");
  process.exit(1);
}
const client = new MongoClient(process.env.MONGODB_URI);
await client.connect();
const db = client.db(process.env.DB_NAME || "caterpro");
const user = await db.collection("user").findOne({ email });
if (!user) throw new Error("User not found");
const r = await db.collection("account").updateOne(
  { userId: user._id, providerId: "credential" },
  { $set: { password: await hashPassword(password), updatedAt: new Date() } }
);
console.log(r.modifiedCount ? "Password updated" : "No credential account found");
await client.close();
