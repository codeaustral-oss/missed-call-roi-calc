import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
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

test("no-call and zero-margin cases separate sales from net contribution after service cost", () => {
  const noCalls = calculateMissedCallRoi({ callsPerMonth: 0, monthlySystemCost: 149 });
  assert.equal(noCalls.missedCalls, 0);
  assert.equal(noCalls.monthlyRevenueLost, 0);
  assert.equal(noCalls.monthlyRecoveredRevenue, 0);
  assert.equal(noCalls.monthlyRecoveredGrossProfit, 0);
  assert.equal(noCalls.netMonthlyGain, -149);
  assert.equal(noCalls.roiMultiple, 0);
  assert.equal(noCalls.paybackDays, null);

  const zeroMargin = calculateMissedCallRoi({ ...INDUSTRY_PRESETS.hvac, grossMarginPct: 0, answerRecoveryPct: 75, monthlySystemCost: 149 });
  assert.equal(zeroMargin.monthlyRecoveredRevenue, 10647);
  assert.equal(zeroMargin.monthlyRecoveredGrossProfit, 0);
  assert.equal(zeroMargin.netMonthlyGain, -149);
  assert.equal(zeroMargin.roiMultiple, 0);
  assert.equal(zeroMargin.paybackDays, null);
});

test("index.html inline module parses cleanly and separates sales, gross profit, and net contribution", () => {
  const html = fs.readFileSync(new URL("./index.html", import.meta.url), "utf8");
  const match = html.match(/<script type="module">([\s\S]*?)<\/script>/);
  assert.ok(match, "expected inline module script in index.html");

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "missed-call-roi-"));
  const scriptPath = path.join(tmpDir, "inline.mjs");
  try {
    fs.writeFileSync(scriptPath, match[1], "utf8");
    const check = spawnSync(process.execPath, ["--check", scriptPath], { encoding: "utf8" });
    assert.equal(check.status, 0, check.stderr);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  const hvac = calculateMissedCallRoi({ ...INDUSTRY_PRESETS.hvac, monthlySystemCost: 149 });
  const fmt = (n) => `$${Number(n).toLocaleString("en-US")}`;
  assert.ok(html.includes(`id="k-loss">${fmt(hvac.monthlyRevenueLost)}<`));
  assert.ok(html.includes(`id="k-ann">${fmt(hvac.annualRevenueLost)}<`));
  assert.ok(html.includes(`id="k-sales">${fmt(hvac.monthlyRecoveredRevenue)}<`));
  assert.ok(html.includes(`id="k-gp">${fmt(hvac.monthlyRecoveredGrossProfit)}<`));
  assert.ok(html.includes(`id="k-net">${fmt(hvac.netMonthlyGain)}<`));
  assert.ok(html.includes(`id="k-roi">${hvac.roiMultiple}x<`));
  assert.ok(html.includes(`join("\\n")`), "expected escaped newline for CSV rows");
  assert.ok(html.includes("-$${abs}"), "expected negative currency formatted as -$amount");
});
