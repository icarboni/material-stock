import { PrismaClient } from "@prisma/client";

declare global {
  // Survives hot reloads in development, which would otherwise open a new
  // connection pool each time.
  var prismaClient: PrismaClient | undefined;
}

/** Created on first use, so the in-memory demo never needs a database. */
export function getDb(): PrismaClient {
  globalThis.prismaClient ??= new PrismaClient();
  return globalThis.prismaClient;
}
