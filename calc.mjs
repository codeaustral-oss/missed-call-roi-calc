// Missed-call revenue leakage & recovery ROI model for home-service & local SMBs.
export const INDUSTRY_PRESETS = {
  hvac: { label: "HVAC & Mechanical", callsPerMonth: 280, missRatePct: 28, avgTicket: 650, closeRatePct: 35, voicemailHangupPct: 80 },
  plumbing: { label: "Plumbing & Emergency", callsPerMonth: 320, missRatePct: 32, avgTicket: 420, closeRatePct: 42, voicemailHangupPct: 85 },
  roofing: { label: "Roofing & Exteriors", callsPerMonth: 140, missRatePct: 26, avgTicket: 4800, closeRatePct: 18, voicemailHangupPct: 78 },
  dental: { label: "Dental Practice", callsPerMonth: 450, missRatePct: 22, avgTicket: 850, closeRatePct: 40, voicemailHangupPct: 74 },
  legal: { label: "Local Law Firm", callsPerMonth: 180, missRatePct: 30, avgTicket: 2400, closeRatePct: 22, voicemailHangupPct: 82 },
  medspa: { label: "MedSpa & Aesthetics", callsPerMonth: 360, missRatePct: 25, avgTicket: 520, closeRatePct: 38, voicemailHangupPct: 76 },
};

export function calculateMissedCallRoi({
  callsPerMonth = 280,
  missRatePct = 28,
  voicemailHangupPct = 80,
  closeRatePct = 35,
  avgTicket = 650,
  grossMarginPct = 55,
  answerRecoveryPct = 75,
  monthlySystemCost = 149,
} = {}) {
  const missedCalls = Math.round(callsPerMonth * (missRatePct / 100));
  const lostLeads = missedCalls * (voicemailHangupPct / 100);
  const lostJobsPerMonth = lostLeads * (closeRatePct / 100);
  const monthlyRevenueLost = Math.round(lostJobsPerMonth * avgTicket);
  const annualRevenueLost = monthlyRevenueLost * 12;

  const expectedRecoveredJobs = lostJobsPerMonth * (answerRecoveryPct / 100);
  const recoveredJobsPerMonth = Number(expectedRecoveredJobs.toFixed(1));
  const monthlyRecoveredRevenue = Math.round(expectedRecoveredJobs * avgTicket);
  const monthlyRecoveredGrossProfit = Math.round(monthlyRecoveredRevenue * (grossMarginPct / 100));
  const netMonthlyGain = monthlyRecoveredGrossProfit - monthlySystemCost;
  const roiMultiple = monthlySystemCost > 0 ? Number((monthlyRecoveredGrossProfit / monthlySystemCost).toFixed(1)) : 0;
  const paybackDays = monthlyRecoveredGrossProfit > 0 ? Math.max(1, Math.round((monthlySystemCost / monthlyRecoveredGrossProfit) * 30)) : null;

  return {
    missedCalls,
    lostJobsPerMonth: Number(lostJobsPerMonth.toFixed(1)),
    monthlyRevenueLost,
    annualRevenueLost,
    recoveredJobsPerMonth,
    monthlyRecoveredRevenue,
    monthlyRecoveredGrossProfit,
    netMonthlyGain,
    roiMultiple,
    paybackDays,
  };
}
