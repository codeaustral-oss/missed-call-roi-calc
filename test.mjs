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

test("fractional recoveries preserve sales and contribution before display rounding", () => {
  const res = calculateMissedCallRoi({ callsPerMonth: 1, missRatePct: 100, voicemailHangupPct: 100, closeRatePct: 100, answerRecoveryPct: 4, avgTicket: 1000, grossMarginPct: 50, monthlySystemCost: 10 });
  assert.equal(res.recoveredJobsPerMonth, 0);
  assert.equal(res.monthlyRecoveredRevenue, 40);
  assert.equal(res.monthlyRecoveredGrossProfit, 20);
  assert.equal(res.netMonthlyGain, 10);
});

test("zero recovery leaves only the monthly service cost", () => {
  const res = calculateMissedCallRoi({ answerRecoveryPct: 0, monthlySystemCost: 149 });
  assert.ok(res.missedCalls > 0);
  assert.equal(res.recoveredJobsPerMonth, 0);
  assert.equal(res.monthlyRecoveredRevenue, 0);
  assert.equal(res.monthlyRecoveredGrossProfit, 0);
  assert.equal(res.netMonthlyGain, -149);
  assert.equal(res.roiMultiple, 0);
  assert.equal(res.paybackDays, null);
});
