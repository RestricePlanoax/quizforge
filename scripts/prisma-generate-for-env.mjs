import { spawnSync } from "node:child_process";

import { readRuntimeEnv, schemaForEnv } from "./prisma-env.mjs";

const schema = schemaForEnv(readRuntimeEnv());

console.log(`Generating Prisma Client using ${schema}`);

const result = spawnSync("prisma", ["generate", "--schema", schema], {
  stdio: "inherit",
  shell: true,
  env: process.env
});

process.exit(result.status ?? 1);
