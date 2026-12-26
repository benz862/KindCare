import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  accountTestDataReasons,
  formatMonthlyValue,
  householdTestDataReasons,
  isFixtureEmail,
} from "./metrics.ts";

describe("owner test-data heuristics", () => {
  it("flags build-era households with no live subscription", () => {
    const reasons = householdTestDataReasons({
      createdAt: "2026-09-15T12:00:00.000Z",
      name: "Rivera household",
      memberCount: 2,
      patientCount: 1,
      subscriptionStatus: null,
      organizerEmail: "organizer@kindcare.app",
      organizerName: "Rivera Organizer",
    });
    assert.equal(reasons.length, 1);
    assert.match(reasons[0], /before public launch/);
  });

  it("does not flag a pre-launch household that is paying", () => {
    const reasons = householdTestDataReasons({
      createdAt: "2026-09-15T12:00:00.000Z",
      name: "Rivera household",
      memberCount: 2,
      patientCount: 1,
      subscriptionStatus: "active",
      organizerEmail: "organizer@kindcare.app",
      organizerName: "Rivera Organizer",
    });
    assert.equal(reasons.length, 0);
  });

  it("flags empty and fixture-looking households with plain reasons", () => {
    const reasons = householdTestDataReasons({
      createdAt: "2026-12-20T12:00:00.000Z",
      name: "Test household",
      memberCount: 0,
      patientCount: 0,
      subscriptionStatus: null,
      organizerEmail: "tester@example.com",
      organizerName: "Demo User",
    });
    assert.ok(reasons.some((reason) => reason.includes("no members")));
    assert.ok(reasons.some((reason) => reason.includes("no supported person")));
    assert.ok(reasons.some((reason) => reason.includes("fixture")));
    assert.ok(reasons.some((reason) => reason.includes("name looks like a fixture")));
  });

  it("never flags accounts in a paying household", () => {
    const reasons = accountTestDataReasons({
      createdAt: "2026-09-15T12:00:00.000Z",
      email: "tester@example.com",
      displayName: "Test Person",
      membershipCount: 0,
      inPayingHousehold: true,
    });
    assert.equal(reasons.length, 0);
  });

  it("flags orphan build-era accounts and fixture emails", () => {
    const reasons = accountTestDataReasons({
      createdAt: "2026-09-18T12:00:00.000Z",
      email: "qa.person@test.com",
      displayName: "QA Person",
      membershipCount: 0,
      inPayingHousehold: false,
    });
    assert.ok(reasons.some((reason) => reason.includes("before public launch")));
    assert.ok(reasons.some((reason) => reason.includes("no household")));
    assert.ok(reasons.some((reason) => reason.includes("fixture")));
  });

  it("leaves a recent, housed, ordinary account alone", () => {
    const reasons = accountTestDataReasons({
      createdAt: "2026-12-26T12:00:00.000Z",
      email: "maria.rivera@gmail.com",
      displayName: "Maria Rivera",
      membershipCount: 1,
      inPayingHousehold: false,
    });
    assert.equal(reasons.length, 0);
  });

  it("recognises fixture email shapes", () => {
    assert.equal(isFixtureEmail("someone@example.com"), true);
    assert.equal(isFixtureEmail("test.user@gmail.com"), true);
    assert.equal(isFixtureEmail("maria.rivera@gmail.com"), false);
    assert.equal(isFixtureEmail(null), false);
  });

  it("formats monthly values for the subscriptions list", () => {
    assert.equal(formatMonthlyValue(1499), "$14.99");
    assert.equal(formatMonthlyValue(0), "$0.00");
  });
});
