export function scoreStudent({ attendancePct, feeBalance, lateCount }) {
  const attendanceGap = 100 - attendancePct;
  const feeWeight = feeBalance > 60000 ? 30 : feeBalance > 0 ? 15 : 0;
  const lateWeight = Math.min(lateCount * 4, 25);
  const score = Math.round(attendanceGap * 0.5 + feeWeight + lateWeight);

  let tier = "Low";
  let guidance = "No action needed — keep monitoring termly.";
  if (score >= 45) {
    tier = "High";
    guidance = "Schedule a guardian meeting this week; flag to counselor.";
  } else if (score >= 22) {
    tier = "Medium";
    guidance = "Send an attendance/fee reminder; watch the next 2 weeks.";
  }
  return { score, tier, guidance };
}