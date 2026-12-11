import test from "node:test";
import assert from "node:assert/strict";
import { calculateMissedCallRoi, INDUSTRY_PRESETS } from "./calc.mjs";

test("computes HVAC missed-call leakage and fast payback", () => {
  const res = calculateMissedCallRoi({ ...INDUSTRY_PRESETS.hvac, monthlySystemCost: 149 });
  assert.equal(res.missedCalls, 78);
  assert.ok(res.monthlyRevenueLost > 10000);
  assert.ok(res.roiMultiple > 20);
  assert.ok(res.paybackDays >= 1 && res.paybackDays <= 5);
});

test("zero missed calls yields zero leakage and null payback", () => {
  const res = calculateMissedCallRoi({ callsPerMonth: 200, missRatePct: 0, monthlySystemCost: 149 });
  assert.equal(res.monthlyRevenueLost, 0);
  assert.equal(res.paybackDays, null);
});
