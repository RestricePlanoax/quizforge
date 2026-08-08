import { existsSync, readFileSync } from "node:fs";
import { dirname, isAbsolute, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export function parseEnvFile(path) {
  if (!existsSync(path)) return {};

  return Object.fromEntries(
    readFileSync(path, "utf8")
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith("#"))
      .map((line) => {
        const separator = line.indexOf("=");
        if (separator === -1) return [line, ""];
        const key = line.slice(0, separator).trim();
        const rawValue = line.slice(separator + 1).trim();
        const value = rawValue.replace(/^["']|["']$/g, "");
        return [key, value];
      })
  );
}

export function readRuntimeEnv() {
  return {
    ...parseEnvFile(resolve(process.cwd(), ".env")),
    ...process.env
  };
}

export function shouldUseSqlite(env) {
  const databaseUrl = env.DATABASE_URL ?? "";
  const provider = env.DATABASE_PROVIDER ?? "";

  return (
    provider.toLowerCase() === "sqlite" || databaseUrl.startsWith("file:")
  );
}

export function schemaForEnv(env) {
  return shouldUseSqlite(env)
    ? "prisma/schema.sqlite.prisma"
    : "prisma/schema.prisma";
}

export function sqlitePathFromDatabaseUrl(databaseUrl) {
  if (!databaseUrl.startsWith("file:")) {
    throw new Error("SQLite DATABASE_URL must start with file:");
  }

  const rawPath = databaseUrl.slice("file:".length);
  if (isAbsolute(rawPath)) return rawPath;

  return resolve(process.cwd(), "prisma", rawPath);
}

export function currentDirname(importMetaUrl) {
  return dirname(fileURLToPath(importMetaUrl));
}
