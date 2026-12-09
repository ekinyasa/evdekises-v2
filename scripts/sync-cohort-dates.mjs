#!/usr/bin/env node
/**
 * Single-source-of-truth cohort schedule synchronizer & verifier for Evdeki Ses.
 *
 * Reads `cohort-schedule.json` and derives all grammatically accurate Turkish
 * display strings (including vowel-harmony / consonant-assimilation locative suffixes),
 * then synchronizes or checks every `<!-- COHORT:<slot> -->...<!-- /COHORT -->`
 * marker across landing HTML, checkout, inline legal modals, standalone legal HTML,
 * and legal Markdown files — without touching legal document revision dates.
 *
 * Usage:
 *   node scripts/sync-cohort-dates.mjs --print
 *   node scripts/sync-cohort-dates.mjs --apply
 *   node scripts/sync-cohort-dates.mjs --check
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SCHEDULE_PATH = path.join(ROOT, "cohort-schedule.json");

const TARGET_FILES = [
  "index.html",
  "legal/on-bilgilendirme.html",
  "legal/mesafeli-satis.html",
  "legal/katilim-kosullari.html",
  "legal/iptal-iade.html",
  "legal-docs/on-bilgilendirme.md",
  "legal-docs/mesafeli-satis-sozlesmesi.md",
  "legal-docs/katilim-kosullari.md",
];

const MONTHS_TR = [
  { name: "Ocak", locative: "Ocak’ta" },
  { name: "Şubat", locative: "Şubat’ta" },
  { name: "Mart", locative: "Mart’ta" },
  { name: "Nisan", locative: "Nisan’da" },
  { name: "Mayıs", locative: "Mayıs’ta" },
  { name: "Haziran", locative: "Haziran’da" },
  { name: "Temmuz", locative: "Temmuz’da" },
  { name: "Ağustos", locative: "Ağustos’ta" },
  { name: "Eylül", locative: "Eylül’de" },
  { name: "Ekim", locative: "Ekim’de" },
  { name: "Kasım", locative: "Kasım’da" },
  { name: "Aralık", locative: "Aralık’ta" },
];

const WEEKDAYS_TR = [
  { title: "Pazar", lower: "pazar" },
  { title: "Pazartesi", lower: "pazartesi" },
  { title: "Salı", lower: "salı" },
  { title: "Çarşamba", lower: "çarşamba" },
  { title: "Perşembe", lower: "perşembe" },
  { title: "Cuma", lower: "cuma" },
  { title: "Cumartesi", lower: "cumartesi" },
];

function parseIsoDate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || "").trim());
  if (!m) {
    throw new Error(`Invalid ISO date (expected YYYY-MM-DD): ${iso}`);
  }
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  const dt = new Date(Date.UTC(year, month - 1, day));
  if (
    dt.getUTCFullYear() !== year ||
    dt.getUTCMonth() !== month - 1 ||
    dt.getUTCDate() !== day
  ) {
    throw new Error(`Non-existent calendar date: ${iso}`);
  }
  return {
    iso,
    year,
    month,
    day,
    monthMeta: MONTHS_TR[month - 1],
    weekday: WEEKDAYS_TR[dt.getUTCDay()],
  };
}

/**
 * Turkish locative suffix (`’da` / `’de` / `’ta` / `’te`) for a 4-digit year.
 */
function yearWithLocative(year) {
  const mod10 = year % 10;
  const mod100 = year % 100;
  if (mod10 !== 0) {
    // 1:bir(de), 2:iki(de), 3:üç(te), 4:dört(te), 5:beş(te), 6:altı(da), 7:yedi(de), 8:sekiz(de), 9:dokuz(da)
    const map = {
      1: "’de",
      2: "’de",
      3: "’te",
      4: "’te",
      5: "’te",
      6: "’da",
      7: "’de",
      8: "’de",
      9: "’da",
    };
    return `${year}${map[mod10]}`;
  }
  // Multiples of 10: 10:on(da), 20:yirmi(de), 30:otuz(da), 40:kırk(ta), 50:elli(de), 60:altmış(ta), 70:yetmiş(te), 80:seksen(de), 90:doksan(da), 00:yüz(de)/bin(de)
  const tensMap = {
    0: "’de",
    10: "’da",
    20: "’de",
    30: "’da",
    40: "’ta",
    50: "’de",
    60: "’ta",
    70: "’te",
    80: "’de",
    90: "’da",
  };
  return `${year}${tensMap[mod100] || "’da"}`;
}

function formatGroupedSessions(parsedDates, separator) {
  // Group consecutive sessions sharing the same year & month
  const groups = [];
  for (const d of parsedDates) {
    const last = groups[groups.length - 1];
    if (last && last.year === d.year && last.month === d.month) {
      last.days.push(d.day);
    } else {
      groups.push({ year: d.year, month: d.month, monthName: d.monthMeta.name, days: [d.day] });
    }
  }
  const allSameYear = groups.every(g => g.year === groups[0].year);
  const parts = groups.map((g, idx) => {
    const isLast = idx === groups.length - 1;
    const yearSuffix = allSameYear ? (isLast ? ` ${g.year}` : "") : ` ${g.year}`;
    return `${g.days.join(", ")} ${g.monthName}${yearSuffix}`;
  });
  if (parts.length <= 1) return parts[0] || "";
  if (separator === "<br>") {
    return parts.join("<br>");
  }
  return `${parts.slice(0, -1).join(", ")} ve ${parts[parts.length - 1]}`;
}

function formatExpandedSessions(parsedDates) {
  const allSameYear = parsedDates.every(d => d.year === parsedDates[0].year);
  const items = parsedDates.map((d, idx) => {
    const isLast = idx === parsedDates.length - 1;
    const yearSuffix = allSameYear ? (isLast ? ` ${d.year}` : "") : ` ${d.year}`;
    return `${d.day} ${d.monthMeta.name}${yearSuffix}`;
  });
  if (items.length <= 1) return items[0] || "";
  return `${items.slice(0, -1).join(", ")} ve ${items[items.length - 1]}`;
}

function buildSlots(schedule) {
  const reg = parseIsoDate(schedule.registrationDeadline);
  const start = parseIsoDate(schedule.startDate);
  const sessions = (schedule.liveSessionDates || []).map(parseIsoDate);
  if (sessions.length === 0) {
    throw new Error("liveSessionDates must contain at least one ISO date");
  }
  const lastSession = sessions[sessions.length - 1];
  const accessEnd = parseIsoDate(schedule.accessEndsDate);
  const hours = String(schedule.sessionHours || "").trim();
  const regTime = String(schedule.registrationDeadlineTime || "23.59").trim();
  const accessTime = String(schedule.accessEndsTime || "23.59").trim();

  return {
    // Registration deadline
    reg_deadline_short: `${reg.day} ${reg.monthMeta.name} ${reg.year}`,
    reg_deadline_datetime: `${reg.day} ${reg.monthMeta.name} ${reg.year}, ${regTime}`,

    // Program start
    start_full: `${start.day} ${start.monthMeta.name} ${start.year}, ${start.weekday.title}`,
    start_date: `${start.day} ${start.monthMeta.name} ${start.year}`,
    start_date_loc: `${start.day} ${start.monthMeta.name} ${yearWithLocative(start.year)}`,
    start_day_month: `${start.day} ${start.monthMeta.name}`,
    start_day_month_loc: `${start.day} ${start.monthMeta.locative}`,

    // Live sessions & hours
    session_weekday_title: start.weekday.title,
    session_weekday_lower: start.weekday.lower,
    session_hours: hours,
    live_sessions_compact: formatGroupedSessions(sessions, "ve"),
    live_sessions_mobile: formatGroupedSessions(sessions, "<br>"),
    live_sessions_expanded: formatExpandedSessions(sessions),
    last_session_day_month_loc: `${lastSession.day} ${lastSession.monthMeta.locative}`,

    // Content access end
    access_end_datetime: `${accessEnd.day} ${accessEnd.monthMeta.name} ${accessEnd.year}, ${accessTime}`,
    access_end_saat: `${accessEnd.day} ${accessEnd.monthMeta.name} ${accessEnd.year} saat ${accessTime}`,
  };
}

const MARKER_RE = /<!--\s*COHORT:([a-z0-9_]+)\s*-->[\s\S]*?<!--\s*\/COHORT\s*-->/g;

// Legacy cohort dates that must NEVER linger in active landing/checkout/legal files
const FORBIDDEN_LEGACY_PATTERNS = [
  /10 Kasım 2026/g,
  /11 Kasım 2026/g,
  /11 Kasım[’']/g,
  /11 Kasım öncesi/g,
  /11, 18, 25 Kasım/g,
  /16 Aralık/g,
  /15 Ocak 2027/g,
  /19\.30–21\.30/g,
  /19:30–21:30/g,
];

function run() {
  const args = new Set(process.argv.slice(2));
  const modeApply = args.has("--apply");
  const modeCheck = args.has("--check");
  const modePrint = args.has("--print");

  if (!modeApply && !modeCheck && !modePrint) {
    console.error("Usage: node scripts/sync-cohort-dates.mjs [--print] [--apply] [--check]");
    process.exit(1);
  }

  const schedule = JSON.parse(fs.readFileSync(SCHEDULE_PATH, "utf8"));
  const slots = buildSlots(schedule);

  if (modePrint) {
    console.log("Schedule status:", schedule.status);
    console.log("Timezone:", schedule.timezone);
    console.table(slots);
  }

  let totalMarkers = 0;
  let totalChanged = 0;
  const errors = [];

  for (const relPath of TARGET_FILES) {
    const absPath = path.join(ROOT, relPath);
    const original = fs.readFileSync(absPath, "utf8");
    let fileMarkerCount = 0;

    const updated = original.replace(MARKER_RE, (fullMatch, key) => {
      fileMarkerCount += 1;
      totalMarkers += 1;
      if (!(key in slots)) {
        errors.push(`${relPath}: Unknown cohort slot key "${key}"`);
        return fullMatch;
      }
      return `<!-- COHORT:${key} -->${slots[key]}<!-- /COHORT -->`;
    });

    if (fileMarkerCount === 0) {
      errors.push(`${relPath}: Found 0 COHORT markers (expected >= 1)`);
    }

    if (modeApply && updated !== original) {
      fs.writeFileSync(absPath, updated, "utf8");
      totalChanged += 1;
      console.log(`Updated ${relPath} (${fileMarkerCount} markers)`);
    }

    const contentToVerify = modeApply ? updated : original;
    if (modeCheck) {
      if (updated !== original && !modeApply) {
        errors.push(`${relPath}: Out of sync with cohort-schedule.json (run with --apply)`);
      }
      for (const pat of FORBIDDEN_LEGACY_PATTERNS) {
        pat.lastIndex = 0;
        const m = pat.exec(contentToVerify);
        if (m) {
          errors.push(`${relPath}: Found stale legacy cohort date/time "${m[0]}"`);
        }
      }
      // Verify legal revision dates were NOT overwritten where expected
      if (relPath !== "index.html" && relPath !== "legal/mesafeli-satis.html" && !contentToVerify.includes("26 Ekim 2026")) {
        errors.push(`${relPath}: Legal document revision date "26 Ekim 2026" appears missing!`);
      }
    }
  }

  if (modeCheck) {
    if (errors.length > 0) {
      console.error("Cohort schedule check FAILED:");
      for (const err of errors) console.error(`  - ${err}`);
      process.exit(1);
    }
    console.log(
      `Cohort schedule check PASSED (${TARGET_FILES.length} files, ${totalMarkers} markers synchronized with cohort-schedule.json; status=${schedule.status}).`
    );
  } else if (modeApply) {
    console.log(`Sync complete (${totalChanged} files updated, ${totalMarkers} markers processed).`);
  }
}

run();
