// BROWSER TESTS ONLY. Stands in for the Razorpay SDK, so the test backend never contacts
// Razorpay. start.mjs preloads it into that backend and nowhere else.
// It must be CommonJS: Node's --require preload patches how CommonJS loads "razorpay".
/* eslint-disable @typescript-eslint/no-require-imports */
const Module = require("node:module");
const fs = require("node:fs");
const { randomUUID } = require("node:crypto");

const dir = process.env.E2E_DIR;

class FakeRazorpay {
  constructor() {
    this.orders = {
      create: async () => ({ id: `order_FAKE${randomUUID().replaceAll("-", "")}` }),
      // A payment exists only once a test writes it. One file per order, so tests can
      // run side by side.
      fetchPayments: async (orderId) => {
        const file = `${dir}/paid/${orderId}.json`;
        return { items: fs.existsSync(file) ? [JSON.parse(fs.readFileSync(file, "utf8"))] : [] };
      },
    };
    this.payments = {
      capture: async () => ({}),
      refund: async () => ({ id: "rfnd_FAKE" }),
    };
  }
}

const load = Module._load;
Module._load = function (request, ...rest) {
  return request === "razorpay" ? FakeRazorpay : load.call(this, request, ...rest);
};
