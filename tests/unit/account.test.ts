import { describe, expect, it } from "vitest";
import { LOGIN_LIMIT, isBlocked, recordAttempt } from "../../src/lib/rate-limit";
import { checkLogin, checkRegister, safeNext } from "../../src/modules/account/validation";

describe("checkLogin", () => {
  it("lowercases and trims the email", () => {
    const result = checkLogin({ email: "  Asha@Example.COM ", password: "x" });
    expect(result.ok && result.data.email).toBe("asha@example.com");
  });
  it("rejects a bad email and an empty password, and never returns the password", () => {
    const result = checkLogin({ email: "nope", password: "" });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(Object.keys(result.errors).sort()).toEqual(["email", "password"]);
      expect(result.values).not.toHaveProperty("password");
    }
  });
});

describe("checkRegister", () => {
  const good = { first_name: "Asha", last_name: "Rao", email: "a@b.in", password: "longenough1" };
  it("accepts good input", () => expect(checkRegister(good).ok).toBe(true));
  it("rejects short passwords and missing names", () => {
    const result = checkRegister({ ...good, password: "short", first_name: " " });
    expect(!result.ok && Object.keys(result.errors).sort()).toEqual(["first_name", "password"]);
  });
  it("ignores non-text values", () => expect(checkRegister({ ...good, email: ["x"] }).ok).toBe(false));
});

describe("safeNext", () => {
  it.each(["/checkout", "/shop?concern=sleep", "/products/a-b"])("allows %s", (path) => expect(safeNext(path)).toBe(path));
  it.each(["//evil.com", "https://evil.com", "/\\evil.com", "javascript:alert(1)", "/a\nb", "/login?next=/login", "/register", undefined, 5])(
    "falls back for %s",
    (value) => expect(safeNext(value)).toBe("/account"),
  );
});

describe("rate limit", () => {
  it("blocks after the limit and recovers after the window", () => {
    const key = "test-key";
    for (let i = 0; i < LOGIN_LIMIT.max; i++) {
      expect(isBlocked(key, 1000)).toBe(false);
      recordAttempt(key, 1000);
    }
    expect(isBlocked(key, 2000)).toBe(true);
    expect(isBlocked(key, 1000 + LOGIN_LIMIT.windowMs + 1)).toBe(false);
  });
  it("does not count a check on its own", () => {
    for (let i = 0; i < 20; i++) expect(isBlocked("other-key", 1000)).toBe(false);
  });
});
