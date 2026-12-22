import type { Enums } from "@/types/database.types";
import type { Attendee, InsertAttendee } from "@/store/slice/attendee";

export type CsvAttendee = Omit<InsertAttendee, "event_id">;

export type AttendeeCsvParseResult = {
  attendees: CsvAttendee[];
  errors: string[];
  duplicateCount: number;
  rowCount: number;
};

const ageRanges = new Set<Enums<"attendee_age_range">>([
  "18_24",
  "25_34",
  "35_44",
  "45_54",
  "55_plus",
]);
const industries = new Set<Enums<"attendee_industry">>([
  "technology",
  "finance",
  "healthcare",
  "education",
  "media_marketing",
  "retail",
  "public_nonprofit",
  "other",
]);
const referralSources = new Set<Enums<"attendee_referral_source">>([
  "email",
  "social_media",
  "referral",
  "website",
  "other",
]);

function parseCsvRecords(input: string): string[][] {
  const records: string[][] = [];
  let record: string[] = [];
  let field = "";
  let quoted = false;

  for (let index = 0; index < input.length; index += 1) {
    const character = input[index];

    if (quoted) {
      if (character === '"' && input[index + 1] === '"') {
        field += '"';
        index += 1;
      } else if (character === '"') {
        quoted = false;
      } else {
        field += character;
      }
      continue;
    }

    if (character === '"') {
      if (field.trim()) {
        throw new Error("Unexpected quote in CSV data.");
      }
      field = "";
      quoted = true;
    } else if (character === ",") {
      record.push(field.trim());
      field = "";
    } else if (character === "\n" || character === "\r") {
      if (character === "\r" && input[index + 1] === "\n") {
        index += 1;
      }
      record.push(field.trim());
      if (record.some((value) => value !== "")) {
        records.push(record);
      }
      record = [];
      field = "";
    } else {
      field += character;
    }
  }

  if (quoted) {
    throw new Error("CSV contains an unclosed quoted field.");
  }

  record.push(field.trim());
  if (record.some((value) => value !== "")) {
    records.push(record);
  }

  return records;
}

function normalizeHeader(value: string): string {
  return value
    .replace(/^\uFEFF/, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function normalizeEnum(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[&+]/g, " ")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function parseBoolean(value: string): boolean | null {
  const normalized = value.trim().toLowerCase();
  if (!normalized) return null;
  if (["true", "yes", "y", "1"].includes(normalized)) return true;
  if (["false", "no", "n", "0"].includes(normalized)) return false;
  return null;
}

export function parseAttendeeCsv(
  input: string,
  existingAttendees: Attendee[],
): AttendeeCsvParseResult {
  let records: string[][];
  try {
    records = parseCsvRecords(input);
  } catch (error) {
    return {
      attendees: [],
      errors: [error instanceof Error ? error.message : "Could not parse this CSV file."],
      duplicateCount: 0,
      rowCount: 0,
    };
  }

  if (records.length < 2) {
    return {
      attendees: [],
      errors: ["The CSV must include a header row and at least one attendee."],
      duplicateCount: 0,
      rowCount: 0,
    };
  }

  const headers = records[0].map(normalizeHeader);
  if (headers.some((header) => !header) || new Set(headers).size !== headers.length) {
    return {
      attendees: [],
      errors: ["The CSV has a blank or duplicate column heading."],
      duplicateCount: 0,
      rowCount: records.length - 1,
    };
  }
  if (!headers.includes("name")) {
    return {
      attendees: [],
      errors: ['The CSV must include a "name" column.'],
      duplicateCount: 0,
      rowCount: records.length - 1,
    };
  }

  const existingEmails = new Set(
    existingAttendees.flatMap((attendee) =>
      attendee.email ? [attendee.email.trim().toLowerCase()] : [],
    ),
  );
  const attendees: CsvAttendee[] = [];
  const errors: string[] = [];
  let duplicateCount = 0;

  for (const [index, values] of records.slice(1).entries()) {
    const line = index + 2;
    if (values.length !== headers.length) {
      errors.push(`Row ${line}: expected ${headers.length} columns but found ${values.length}.`);
      continue;
    }

    const row = Object.fromEntries(headers.map((header, column) => [header, values[column]]));
    const name = row.name?.trim() ?? "";
    const email = row.email?.trim() ?? "";
    const rowErrors: string[] = [];

    if (!name) rowErrors.push("name is required");
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      rowErrors.push("email is invalid");
    }

    const status = (row.status?.trim().toLowerCase() || "registered") as Enums<"attendee_status">;
    if (status !== "registered" && status !== "cancelled") {
      rowErrors.push('status must be "registered" or "cancelled"');
    }

    const normalizedAgeRange = normalizeEnum(row.age_range ?? "");
    const ageRangeValue = normalizedAgeRange === "55" ? "55_plus" : normalizedAgeRange;
    const ageRange = ageRangeValue ? (ageRangeValue as Enums<"attendee_age_range">) : null;
    if (ageRangeValue && !ageRanges.has(ageRange!)) rowErrors.push("age_range is not valid");

    const industryValue = normalizeEnum(row.industry ?? "");
    const industry = industryValue ? (industryValue as Enums<"attendee_industry">) : null;
    if (industryValue && !industries.has(industry!)) rowErrors.push("industry is not valid");

    const referralValue = normalizeEnum(row.referral_source ?? "");
    const referralSource = referralValue
      ? (referralValue as Enums<"attendee_referral_source">)
      : null;
    if (referralValue && !referralSources.has(referralSource!)) {
      rowErrors.push("referral_source is not valid");
    }

    const firstTimeValue = row.first_time_attendee ? parseBoolean(row.first_time_attendee) : null;
    if (row.first_time_attendee?.trim() && firstTimeValue === null) {
      rowErrors.push("first_time_attendee must be true/false, yes/no, or 1/0");
    }

    let checkedInAt: string | null = null;
    if (row.checked_in_at?.trim()) {
      const parsedDate = new Date(row.checked_in_at);
      if (Number.isNaN(parsedDate.getTime())) {
        rowErrors.push("checked_in_at must be a valid date/time");
      } else {
        checkedInAt = parsedDate.toISOString();
      }
    } else if (row.checked_in?.trim()) {
      const checkedIn = parseBoolean(row.checked_in);
      if (checkedIn === null) {
        rowErrors.push("checked_in must be true/false, yes/no, or 1/0");
      } else if (checkedIn) {
        checkedInAt = new Date().toISOString();
      }
    }

    if (status === "cancelled" && checkedInAt) {
      rowErrors.push("cancelled attendees cannot have a check-in time");
    }
    if (email && existingEmails.has(email.toLowerCase())) {
      duplicateCount += 1;
      continue;
    }

    if (rowErrors.length > 0) {
      errors.push(`Row ${line}: ${rowErrors.join(", ")}.`);
      continue;
    }

    if (email) existingEmails.add(email.toLowerCase());
    attendees.push({
      name,
      email: email || null,
      status,
      age_range: ageRange,
      industry,
      location: row.location?.trim() || null,
      referral_source: referralSource,
      checked_in_at: checkedInAt,
      first_time_attendee: firstTimeValue,
    });
  }

  return { attendees, errors, duplicateCount, rowCount: records.length - 1 };
}
