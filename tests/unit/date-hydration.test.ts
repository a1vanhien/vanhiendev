import { describe, expect, it } from "vitest";
import { toDate, withDateFields, withDates } from "@/lib/utils/date";

describe("toDate", () => {
  it("returns the same Date instance when given a Date", () => {
    const date = new Date("2026-03-15T00:00:00Z");
    expect(toDate(date)).toBe(date);
  });

  it("parses an ISO string into a Date", () => {
    const result = toDate("2026-03-15T00:00:00.000Z");
    expect(result).toBeInstanceOf(Date);
    expect(result?.toISOString()).toBe("2026-03-15T00:00:00.000Z");
  });

  it("returns null for null and undefined", () => {
    expect(toDate(null)).toBeNull();
    expect(toDate(undefined)).toBeNull();
  });

  it("returns null for an unparseable string", () => {
    expect(toDate("not-a-date")).toBeNull();
  });

  it("returns null for an invalid Date", () => {
    expect(toDate(new Date("nope"))).toBeNull();
  });
});

describe("withDateFields", () => {
  it("rehydrates the requested date fields", () => {
    const row = {
      id: "1",
      publishedAt: "2026-03-15T00:00:00.000Z",
      createdAt: "2026-01-01T00:00:00.000Z",
      title: "Hello",
    };

    const result = withDateFields(row, "publishedAt", "createdAt");

    expect(result.publishedAt).toBeInstanceOf(Date);
    expect(result.createdAt).toBeInstanceOf(Date);
    expect(result.title).toBe("Hello");
  });

  it("does not mutate the input", () => {
    const row = { publishedAt: "2026-03-15T00:00:00.000Z" };
    withDateFields(row, "publishedAt");
    expect(typeof row.publishedAt).toBe("string");
  });

  it("keeps null date fields as null", () => {
    const result = withDateFields({ publishedAt: null }, "publishedAt");
    expect(result.publishedAt).toBeNull();
  });
});

describe("withDates", () => {
  it("rehydrates date fields across a list", () => {
    const rows = [
      { id: "1", publishedAt: "2026-03-15T00:00:00.000Z" },
      { id: "2", publishedAt: null },
    ];

    const result = withDates(rows, "publishedAt");

    expect(result[0]?.publishedAt).toBeInstanceOf(Date);
    expect(result[1]?.publishedAt).toBeNull();
  });

  it("returns an empty array for an empty input", () => {
    expect(withDates([], "publishedAt")).toEqual([]);
  });
});
