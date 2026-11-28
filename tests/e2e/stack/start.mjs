// Starts the servers the browser tests use. Playwright runs it:
//   node tests/e2e/stack/start.mjs backend | shop
// They have their own database, ports, prices and a fake Razorpay, so a test run
// never touches your shop's data and never contacts Razorpay.
import { execFileSync, spawn } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const DATABASE = "medusa_e2e";
const BACKEND_PORT = "9123";
const SHOP_PORT = "3100";

const root = resolve(import.meta.dirname, "../../..");
const backend = resolve(root, "backend");
const dir = process.env.E2E_DIR;
if (!dir) throw new Error("E2E_DIR is not set. Run the tests with: npm run test:e2e");
const keyFile = `${dir}/publishable-key`;

// The local development database address, pointed at the test database instead.
function testDatabaseUrl() {
  const line = readFileSync(`${backend}/.env`, "utf8").split("\n").find((l) => l.startsWith("DATABASE_URL="));
  const url = new URL(line.slice("DATABASE_URL=".length).trim().replace(/^["']|["']$/g, ""));
  url.pathname = `/${DATABASE}`;
  // These tests write prices and orders, so they only ever run against this machine.
  if (!["127.0.0.1", "localhost"].includes(url.hostname)) {
    throw new Error("Browser tests need the local database from infra/docker/compose.yml");
  }
  return url.toString();
}

// Made-up prices, for the test database only. One product stays unpriced.
function writeTestPrices() {
  const { products } = JSON.parse(readFileSync(`${root}/catalog/catalog.json`, "utf8"));
  const special = { "bonfortis-k2": 499.5, cordyvital: 101.1 };
  const prices = Object.fromEntries(
    products.map(({ slug }) => {
      const price = slug === "charcoal-pro" ? null : (special[slug] ?? 100);
      return [slug, { mrp: price === null ? null : 600, price }];
    }),
  );
  writeFileSync(`${dir}/prices.json`, JSON.stringify({ shippingFlatInr: 50, products: prices }));
}

// Runs until Playwright stops it.
function serve(command, args, options) {
  const child = spawn(command, args, { stdio: "inherit", ...options });
  for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => child.kill(signal));
  child.on("exit", (code) => process.exit(code ?? 1));
}

function startBackend() {
  mkdirSync(`${dir}/paid`, { recursive: true });
  rmSync(keyFile, { force: true });

  const compose = ["compose", "-f", `${root}/infra/docker/compose.yml`];
  execFileSync("docker", [...compose, "up", "-d", "--wait"], { stdio: "inherit" });
  const psql = (sql) =>
    execFileSync("docker", [...compose, "exec", "-T", "db", "psql", "-U", "shop", "-d", "postgres", "-Atc", sql], {
      encoding: "utf8",
    }).trim();
  if (!psql(`select 1 from pg_database where datname = '${DATABASE}'`)) psql(`create database ${DATABASE}`);

  writeTestPrices();
  // These win over backend/.env, which only fills in what is not already set.
  const env = {
    ...process.env,
    APP_ENV: "test",
    DATABASE_URL: testDatabaseUrl(),
    REDIS_URL: "",
    RAZORPAY_KEY_ID: "rzp_test_E2EFAKE",
    RAZORPAY_KEY_SECRET: "fake-for-browser-tests",
    RAZORPAY_WEBHOOK_SECRET: "",
    NODE_OPTIONS: `--require ${resolve(import.meta.dirname, "fake-razorpay.cjs")}`,
  };
  const medusa = (args, options) =>
    execFileSync("npx", ["medusa", ...args], { cwd: backend, env, ...options });

  medusa(["db:migrate"], { stdio: "inherit" });
  const seeded = medusa(["exec", "./src/scripts/seed-catalog.ts"], {
    env: { ...env, CATALOG_PRICES: `${dir}/prices.json` },
    encoding: "utf8",
  });
  const key = seeded.match(/MEDUSA_PUBLISHABLE_KEY=(pk_[A-Za-z0-9]+)/)?.[1];
  if (!key) throw new Error("The seed did not print a publishable key");
  writeFileSync(keyFile, key);

  serve("npx", ["medusa", "develop", "-p", BACKEND_PORT], { cwd: backend, env });
}

function startShop() {
  const env = {
    ...process.env,
    APP_ENV: "test",
    APP_URL: `http://localhost:${SHOP_PORT}`,
    MEDUSA_BACKEND_URL: `http://localhost:${BACKEND_PORT}`,
    MEDUSA_PUBLISHABLE_KEY: readFileSync(keyFile, "utf8"),
  };
  // The production build, as shoppers get it.
  execFileSync("npx", ["next", "build"], { cwd: root, stdio: "inherit" });
  serve("npx", ["next", "start", "-p", SHOP_PORT], { cwd: root, env });
}

const target = process.argv[2];
if (target === "backend") startBackend();
else if (target === "shop") startShop();
else throw new Error("Give backend or shop");
