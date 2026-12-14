import { describe, expect, it } from "vitest";
import { ValidationError } from "./errors";
import { parseUuidParam } from "./uuid-param";

function makeReq(params: Record<string, string>) {
  return { params } as unknown as Parameters<typeof parseUuidParam>[0];
}

describe("parseUuidParam", () => {
  it("returns the UUID when valid", () => {
    const id = "550e8400-e29b-41d4-a716-446655440000";
    expect(parseUuidParam(makeReq({ id }), "id")).toBe(id);
  });

  // zod 4's z.uuid() would reject these non-RFC ids with a 400; the API kept
  // zod 3's lenient 8-4-4-4-12 check, so an unknown id still reaches the 404 path.
  it("accepts non-RFC 8-4-4-4-12 hex ids", () => {
    for (const id of [
      "11111111-1111-1111-1111-111111111111",
      "00000000-0000-0000-0000-999999999999"
    ]) {
      expect(parseUuidParam(makeReq({ id }), "id")).toBe(id);
    }
  });

  it("throws ValidationError on a non-UUID string", () => {
    expect(() => parseUuidParam(makeReq({ id: "not-a-uuid" }), "id")).toThrow(
      ValidationError
    );
  });

  it("throws ValidationError when the param is missing", () => {
    expect(() => parseUuidParam(makeReq({}), "id")).toThrow(ValidationError);
  });

  it("error message identifies the bad param name", () => {
    try {
      parseUuidParam(makeReq({ companyId: "nope" }), "companyId");
      throw new Error("should have thrown");
    } catch (err) {
      expect(err).toBeInstanceOf(ValidationError);
      const ve = err as ValidationError;
      expect(ve.message).toContain("companyId");
    }
  });
});
