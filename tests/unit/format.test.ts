import { describe, expect, it } from "vitest";
import {
  formatCompactNumber,
  formatDate,
  formatDateRange,
  formatFullDate,
  formatRelativeTime,
  toIsoString,
} from "@/lib/utils/format";

describe("formatDate", () => {
  it("formats a date as 'Mon YYYY'", () => {
    expect(formatDate(new Date("2026-03-15T00:00:00Z"))).toBe("Mar 2026");
  });

  it("returns an empty string for null and undefined", () => {
    expect(formatDate(null)).toBe("");
    expect(formatDate(undefined)).toBe("");
  });

  it("accepts an ISO string, as produced by a warm cache", () => {
    expect(formatDate("2026-03-15T00:00:00.000Z")).toBe("Mar 2026");
  });

  it("returns an empty string for an unparseable value", () => {
    expect(formatDate("not-a-date")).toBe("");
  });
});

describe("formatFullDate", () => {
  it("formats a date as 'D Month YYYY'", () => {
    expect(formatFullDate(new Date("2026-03-15T00:00:00Z"))).toBe("15 March 2026");
  });

  it("accepts an ISO string", () => {
    expect(formatFullDate("2026-03-15T00:00:00.000Z")).toBe("15 March 2026");
  });
});

describe("formatDateRange", () => {
  it("formats a closed range", () => {
    expect(
      formatDateRange(
        new Date("2024-01-01T00:00:00Z"),
        new Date("2025-06-01T00:00:00Z"),
        false,
      ),
    ).toBe("Jan 2024 — Jun 2025");
  });

  it("shows 'Present' for a current role", () => {
    expect(
      formatDateRange(new Date("2025-06-01T00:00:00Z"), null, true),
    ).toBe("Jun 2025 — Present");
  });

  it("handles a missing start date", () => {
    expect(formatDateRange(null, new Date("2025-06-01T00:00:00Z"), false)).toBe(
      "Jun 2025",
    );
  });

  it("returns an empty string when both dates are missing", () => {
    expect(formatDateRange(null, null, false)).toBe("");
  });

  it("accepts ISO strings on both ends", () => {
    expect(
      formatDateRange("2024-01-01T00:00:00.000Z", "2025-06-01T00:00:00.000Z", false),
    ).toBe("Jan 2024 — Jun 2025");
  });
});

describe("toIsoString", () => {
  it("converts a Date to an ISO string", () => {
    expect(toIsoString(new Date("2026-03-15T00:00:00Z"))).toBe(
      "2026-03-15T00:00:00.000Z",
    );
  });

  it("passes an ISO string through unchanged", () => {
    expect(toIsoString("2026-03-15T00:00:00.000Z")).toBe("2026-03-15T00:00:00.000Z");
  });

  it("returns null for missing values", () => {
    expect(toIsoString(null)).toBeNull();
    expect(toIsoString(undefined)).toBeNull();
  });

  it("returns null for an unparseable value", () => {
    expect(toIsoString("not-a-date")).toBeNull();
  });
});

describe("formatRelativeTime", () => {
  it("formats a past moment", () => {
    const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
    expect(formatRelativeTime(threeDaysAgo)).toContain("day");
  });

  it("returns an empty string for null", () => {
    expect(formatRelativeTime(null)).toBe("");
  });
});

describe("formatCompactNumber", () => {
  it("compacts large numbers", () => {
    expect(formatCompactNumber(1200)).toBe("1.2K");
  });

  it("leaves small numbers intact", () => {
    expect(formatCompactNumber(42)).toBe("42");
  });
});
