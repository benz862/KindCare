import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { formatUsPhone, normalizeUsPhone } from "./sms.ts";

describe("normalizeUsPhone", () => {
  it("accepts common typed US forms", () => {
    assert.equal(normalizeUsPhone("(239) 555-0123"), "+12395550123");
    assert.equal(normalizeUsPhone("239-555-0123"), "+12395550123");
    assert.equal(normalizeUsPhone("2395550123"), "+12395550123");
    assert.equal(normalizeUsPhone("1-239-555-0123"), "+12395550123");
    assert.equal(normalizeUsPhone("+1 239 555 0123"), "+12395550123");
  });

  it("rejects numbers that are not US mobile numbers", () => {
    assert.equal(normalizeUsPhone(""), null);
    assert.equal(normalizeUsPhone("555-0123"), null);
    assert.equal(normalizeUsPhone("+44 20 7946 0958"), null);
    assert.equal(normalizeUsPhone("239-555-01234"), null);
  });
});

describe("formatUsPhone", () => {
  it("formats an E.164 US number for display", () => {
    assert.equal(formatUsPhone("+12395550123"), "(239) 555-0123");
  });

  it("leaves an unexpected value unchanged", () => {
    assert.equal(formatUsPhone("5550123"), "5550123");
  });
});
