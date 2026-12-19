import { FieldValue, Timestamp, type DocumentData } from "firebase-admin/firestore";
import { logger } from "firebase-functions";
import { onDocumentCreated, onDocumentUpdated } from "firebase-functions/v2/firestore";
import { onSchedule } from "firebase-functions/v2/scheduler";

import { db } from "./common";

// How reports are reviewed (decided November 2026):
// - Serious reports must be reviewed within 24 hours, the rest within 3 days.
// - Anyone with open reports from AUTO_HIDE_REPORTERS different people is
//   hidden from Discover until their reports are reviewed.
// - A daily email lists every open report, most urgent first, and each
//   serious report is also emailed the moment it comes in.
//
// Reviewing: in the Firebase console, open the report in `reports` and set
// `outcome` to "no_action" or "action_taken". That marks it reviewed and
// lifts the automatic hide once no 3 open reporters remain.
//
// Emails go through Resend (resend.com). Set in functions/.env:
//   RESEND_API_KEY, REPORTS_DIGEST_TO (comma-separated), REPORTS_DIGEST_FROM.
// Without them, digests are only written to the function logs.

/** Must match REPORT_REASONS in artifacts/mobile/components/ReportModal.tsx. */
export const SERIOUS_CATEGORIES = new Set([
  "Harassment or threats",
  "Sexual photos or messages",
  "Hate speech",
  "Scam, spam or asking for money",
  "Under 18",
  "Something that happened in person",
]);
export const SERIOUS_DUE_HOURS = 24;
export const STANDARD_DUE_HOURS = 72;
export const AUTO_HIDE_REPORTERS = 3;

const DIGEST_TIME_ZONE = "America/New_York";
const HOUR_MS = 60 * 60 * 1000;
const OUTCOMES = new Set(["no_action", "action_taken"]);

function reportedAt(r: DocumentData): Date {
  return r.timestamp instanceof Timestamp ? r.timestamp.toDate() : new Date();
}

function dueAt(category: string, at: Date): Date {
  const hours = SERIOUS_CATEGORIES.has(category) ? SERIOUS_DUE_HOURS : STANDARD_DUE_HOURS;
  return new Date(at.getTime() + hours * HOUR_MS);
}

function formatTime(d: Date): string {
  return d.toLocaleString("en-US", {
    timeZone: DIGEST_TIME_ZONE,
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  });
}

function formatDue(due: Date, now: Date): string {
  const hours = Math.round((due.getTime() - now.getTime()) / HOUR_MS);
  if (hours < 0) return `OVERDUE by ${-hours}h`;
  return hours < 1 ? "due within the hour" : `due in ${hours}h`;
}

/**
 * Recounts the distinct people with open reports about one person and
 * hides or unhides them in `moderation/{uid}` (read by nearbyProfiles).
 */
async function updateModeration(reportedId: string): Promise<void> {
  const open = await db
    .collection("reports")
    .where("reportedProfileId", "==", reportedId)
    .get();
  const reporters = new Set(
    open.docs.filter((d) => d.get("outcome") == null).map((d) => d.get("reporterId") as string),
  );
  await db.collection("moderation").doc(reportedId).set(
    {
      hidden: reporters.size >= AUTO_HIDE_REPORTERS,
      openReporters: reporters.size,
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true },
  );
}

async function sendEmail(subject: string, text: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.REPORTS_DIGEST_TO;
  const from = process.env.REPORTS_DIGEST_FROM ?? "Finiti Reports <reports@example.com>";
  if (!key || !to) {
    logger.warn("RESEND_API_KEY or REPORTS_DIGEST_TO not set; report email not sent", { subject });
    logger.info(text);
    return false;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: to.split(",").map((s) => s.trim()), subject, text }),
  });
  if (!res.ok) throw new Error(`Email failed: ${res.status} ${await res.text().catch(() => "")}`);
  return true;
}

async function profileName(uid: string): Promise<string> {
  const snap = await db.collection("profiles").doc(uid).get();
  const name = snap.get("name");
  return typeof name === "string" && name ? name : "(profile deleted)";
}

const HOW_TO_REVIEW =
  'To review: in the Firebase console, open each report in "reports" and set outcome to "no_action" or "action_taken".';

/**
 * A new report: block the reported person for the reporter, update the
 * automatic hide, and email serious reports right away.
 */
export const onReportCreated = onDocumentCreated("reports/{reportId}", async (event) => {
  const report = event.data?.data();
  if (!report) return;
  const reporterId = report.reporterId as string;
  const reportedId = report.reportedProfileId as string;

  // Reporting someone also blocks them (the app does this too; this makes sure).
  await db.collection("blocks").doc(`${reporterId}_${reportedId}`).set(
    { blockerId: reporterId, blockedProfileId: reportedId, createdAt: FieldValue.serverTimestamp() },
    { merge: true },
  );
  await updateModeration(reportedId);

  const category = report.category as string;
  if (!SERIOUS_CATEGORIES.has(category)) return;
  try {
    const at = reportedAt(report);
    const text = [
      `New serious report ${event.params.reportId}: ${category}. Review by ${formatTime(dueAt(category, at))}.`,
      "",
      `Reported: ${await profileName(reportedId)} (${reportedId})`,
      `By: ${reporterId} on ${formatTime(at)}`,
      `Note: ${String(report.note ?? "").trim() || "(none)"}`,
      "",
      HOW_TO_REVIEW,
    ].join("\n");
    await sendEmail(`Finiti: serious report (${category})`, text);
  } catch (err) {
    // The report still appears in the next daily digest.
    logger.error("Serious report email failed", { reportId: event.params.reportId, err: String(err) });
  }
});

/** A report was reviewed in the console: stamp it and recheck the automatic hide. */
export const onReportUpdated = onDocumentUpdated("reports/{reportId}", async (event) => {
  const before = event.data?.before.data();
  const after = event.data?.after.data();
  if (!before || !after) return;
  if (before.outcome === after.outcome) return;
  if (after.outcome != null && !OUTCOMES.has(after.outcome)) {
    logger.warn('Report outcome must be "no_action" or "action_taken"', { reportId: event.params.reportId });
    return;
  }
  if (after.outcome != null && after.reviewedAt == null) {
    await event.data!.after.ref.update({ reviewedAt: FieldValue.serverTimestamp() });
  }
  await updateModeration(after.reportedProfileId as string);
});

/** Every open report, most urgent first, as a plain-text email. */
async function buildDigest(now: Date) {
  const snap = await db.collection("reports").get();
  const open = snap.docs.filter((d) => d.get("outcome") == null);
  if (open.length === 0) return null;

  const perPerson = new Map<string, { reports: number; reporters: Set<string> }>();
  for (const d of open) {
    const id = d.get("reportedProfileId") as string;
    const entry = perPerson.get(id) ?? { reports: 0, reporters: new Set<string>() };
    entry.reports += 1;
    entry.reporters.add(d.get("reporterId") as string);
    perPerson.set(id, entry);
  }
  const names = new Map<string, string>();
  await Promise.all([...perPerson.keys()].map(async (id) => names.set(id, await profileName(id))));

  const items = open
    .map((d) => {
      const r = d.data();
      return { id: d.id, r, at: reportedAt(r), due: dueAt(r.category, reportedAt(r)) };
    })
    .sort((a, b) => a.due.getTime() - b.due.getTime());
  const overdue = items.filter((i) => i.due < now).length;
  const serious = items.filter((i) => SERIOUS_CATEGORIES.has(i.r.category)).length;
  const hidden = [...perPerson.values()].filter((p) => p.reporters.size >= AUTO_HIDE_REPORTERS).length;

  const lines = [
    `${open.length} open report${open.length === 1 ? "" : "s"}: ${serious} serious (review within ${SERIOUS_DUE_HOURS}h), ` +
      `${open.length - serious} standard (within ${STANDARD_DUE_HOURS / 24} days). ${overdue} overdue.`,
    hidden > 0
      ? `${hidden} ${hidden === 1 ? "person is" : "people are"} hidden from Discover (reported by ${AUTO_HIDE_REPORTERS}+ people) until reviewed.`
      : "",
    "",
    "Most urgent first:",
    "",
  ];
  for (const { id, r, at, due } of items) {
    const person = perPerson.get(r.reportedProfileId)!;
    lines.push(
      `${id}  ${r.category}${SERIOUS_CATEGORIES.has(r.category) ? " (SERIOUS)" : ""}  ${formatDue(due, now)}`,
      `  Reported: ${names.get(r.reportedProfileId)} (${r.reportedProfileId}), ${person.reports} open report${person.reports === 1 ? "" : "s"} ` +
        `from ${person.reporters.size} ${person.reporters.size === 1 ? "person" : "people"}` +
        (person.reporters.size >= AUTO_HIDE_REPORTERS ? ", HIDDEN from Discover" : ""),
      `  By: ${r.reporterId} on ${formatTime(at)}`,
      `  Note: ${String(r.note ?? "").trim() || "(none)"}`,
      "",
    );
  }
  lines.push(HOW_TO_REVIEW);

  const subject = overdue > 0
    ? `Finiti reports: ${open.length} open, ${overdue} overdue`
    : `Finiti reports: ${open.length} open`;
  return { subject, text: lines.filter((l, i, a) => !(l === "" && a[i - 1] === "")).join("\n") };
}

/** The daily report email, 8am New York time. Skips days with nothing open. */
export const dailyReportDigest = onSchedule(
  { schedule: "0 8 * * *", timeZone: DIGEST_TIME_ZONE },
  async () => {
    const digest = await buildDigest(new Date());
    if (digest) await sendEmail(digest.subject, digest.text);
  },
);
