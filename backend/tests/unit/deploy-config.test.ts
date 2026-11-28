import { describe, expect, it } from "vitest";
import { parseEnv } from "../../src/lib/env";
import { redisModules } from "../../src/lib/redis-modules";

const base = {
  APP_ENV: "test", DATABASE_URL: "postgresql://shop:x@postgres:5432/medusa",
  JWT_SECRET: "j", COOKIE_SECRET: "c", STORE_CORS: "a", ADMIN_CORS: "a", AUTH_CORS: "a",
};

describe("worker mode", () => {
  it("defaults to one shared process", () => {
    expect(parseEnv(base).WORKER_MODE).toBe("shared");
  });
  it("rejects an unknown mode", () => {
    expect(() => parseEnv({ ...base, WORKER_MODE: "jobs" })).toThrow(/WORKER_MODE/);
  });
  it.each(["server", "worker"])("needs Redis to run a separate %s", (mode) => {
    expect(() => parseEnv({ ...base, WORKER_MODE: mode })).toThrow(/REDIS_URL/);
    expect(parseEnv({ ...base, WORKER_MODE: mode, REDIS_URL: "redis://redis:6379" }).WORKER_MODE).toBe(mode);
  });
});

describe("Redis modules", () => {
  it("adds none without a Redis address", () => {
    expect(redisModules(undefined)).toEqual([]);
  });
  it("moves events, workflows, locks and cache to Redis", () => {
    expect(redisModules("redis://redis:6379").map((module) => module.resolve)).toEqual([
      "@medusajs/medusa/event-bus-redis",
      "@medusajs/medusa/workflow-engine-redis",
      "@medusajs/medusa/locking",
      "@medusajs/medusa/caching",
    ]);
  });
});
