import { execSync } from "node:child_process";

const run = (command) => execSync(command, { stdio: "inherit" });

run("npx prisma generate");

// Only a production deployment of the real app may change its database. The
// demo has none, and a preview must not migrate data that production uses.
const { DATABASE_URL, DEMO_MODE, VERCEL_ENV } = process.env;
if (DATABASE_URL && DEMO_MODE !== "true" && VERCEL_ENV === "production") {
  run("npx prisma migrate deploy");
} else {
  console.log("Skipping database migrations.");
}

run("npx react-router build");
