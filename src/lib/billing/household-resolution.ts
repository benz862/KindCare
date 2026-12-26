/**
 * Given a household organizer's active organizer memberships, return the
 * household id only when there is exactly one distinct household. Any
 * ambiguity (none, or several) returns null so billing sync fails closed
 * instead of attaching a subscription to the wrong household.
 */
export function pickSingleOrganizerHouseholdId(
  rows: { household_id: string }[],
) {
  const ids = new Set(rows.map((row) => row.household_id));
  return ids.size === 1 ? [...ids][0] : null;
}
