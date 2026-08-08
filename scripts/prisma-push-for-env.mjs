import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";

import {
  readRuntimeEnv,
  schemaForEnv,
  shouldUseSqlite,
  sqlitePathFromDatabaseUrl
} from "./prisma-env.mjs";

const env = readRuntimeEnv();
const schema = schemaForEnv(env);

console.log(`Pushing database schema using ${schema}`);

const pushResult = spawnSync("prisma", ["db", "push", "--schema", schema], {
  stdio: "inherit",
  shell: true,
  env: process.env
});

if (pushResult.status === 0 || !shouldUseSqlite(env)) {
  process.exit(pushResult.status ?? 1);
}

const databasePath = sqlitePathFromDatabaseUrl(env.DATABASE_URL ?? "");

if (existsSync(databasePath)) {
  const tablesResult = spawnSync(
    "sqlite3",
    [databasePath, "SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name;"],
    {
      encoding: "utf8",
      shell: true
    }
  );

  const tables = new Set(tablesResult.stdout.trim().split(/\s+/).filter(Boolean));
  const expectedTables = ["Question", "Quiz", "UploadedFile", "User"];

  if (expectedTables.every((table) => tables.has(table))) {
    console.warn(
      "Prisma db push failed for SQLite, but the local database already has the expected tables."
    );
    process.exit(0);
  }

  console.error(
    "Prisma db push failed and the existing SQLite database does not match the expected schema."
  );
  process.exit(pushResult.status ?? 1);
}

console.warn("Prisma db push failed for SQLite. Applying generated SQL fallback.");

const diffResult = spawnSync(
  "prisma",
  [
    "migrate",
    "diff",
    "--from-empty",
    "--to-schema-datamodel",
    schema,
    "--script"
  ],
  {
    encoding: "utf8",
    shell: true,
    env: process.env
  }
);

if (diffResult.status !== 0) {
  process.stderr.write(diffResult.stderr);
  process.exit(diffResult.status ?? 1);
}

const sqliteResult = spawnSync("sqlite3", [databasePath], {
  input: diffResult.stdout,
  stdio: ["pipe", "inherit", "inherit"],
  shell: true
});

process.exit(sqliteResult.status ?? 1);
