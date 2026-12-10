import { describe, expect, it } from "vitest";
import { listQuerySchema, toPage } from "./pagination";

describe("listQuerySchema", () => {
  it("applies defaults", () => {
    expect(listQuerySchema.parse({})).toMatchObject({ page: 1, pageSize: 20, order: "desc" });
  });

  it("coerces query-string numbers and rejects oversized pages", () => {
    expect(listQuerySchema.parse({ page: "3", pageSize: "50" })).toMatchObject({ page: 3, pageSize: 50 });
    expect(() => listQuerySchema.parse({ pageSize: "500" })).toThrow();
  });
});

describe("toPage", () => {
  it("computes page count, never below 1", () => {
    expect(toPage([], 0, { page: 1, pageSize: 20 }).pageCount).toBe(1);
    expect(toPage([], 41, { page: 1, pageSize: 20 }).pageCount).toBe(3);
  });
});
