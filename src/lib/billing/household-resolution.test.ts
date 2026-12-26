import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { pickSingleOrganizerHouseholdId } from "./household-resolution.ts";

describe("pickSingleOrganizerHouseholdId", () => {
  it("returns the household when there is exactly one", () => {
    assert.equal(
      pickSingleOrganizerHouseholdId([{ household_id: "household-1" }]),
      "household-1",
    );
  });

  it("tolerates duplicate rows for the same household", () => {
    assert.equal(
      pickSingleOrganizerHouseholdId([
        { household_id: "household-1" },
        { household_id: "household-1" },
      ]),
      "household-1",
    );
  });

  it("fails closed when the organizer has no organizer household", () => {
    assert.equal(pickSingleOrganizerHouseholdId([]), null);
  });

  it("fails closed when the organizer runs several households", () => {
    assert.equal(
      pickSingleOrganizerHouseholdId([
        { household_id: "household-1" },
        { household_id: "household-2" },
      ]),
      null,
    );
  });
});
