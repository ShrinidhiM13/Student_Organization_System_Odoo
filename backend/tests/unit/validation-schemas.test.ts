import { describe, it, expect } from "vitest";
import {
  paginationQuerySchema,
  uuidParamSchema,
} from "../../src/shared/validation/common.schemas";

describe("Common Validation Schemas Unit Tests", () => {
  describe("paginationQuerySchema", () => {
    it("should apply default values when query params are empty", () => {
      const result = paginationQuerySchema.safeParse({});
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.page).toBe(1);
        expect(result.data.limit).toBe(20);
        expect(result.data.sortOrder).toBe("asc");
      }
    });

    it("should transform valid string inputs to numbers", () => {
      const result = paginationQuerySchema.safeParse({
        page: "3",
        limit: "50",
        sortOrder: "desc",
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.page).toBe(3);
        expect(result.data.limit).toBe(50);
        expect(result.data.sortOrder).toBe("desc");
      }
    });

    it("should reject limit exceeding 100", () => {
      const result = paginationQuerySchema.safeParse({ limit: "150" });
      expect(result.success).toBe(false);
    });

    it("should reject negative or zero page number", () => {
      const result = paginationQuerySchema.safeParse({ page: "0" });
      expect(result.success).toBe(false);
    });
  });

  describe("uuidParamSchema", () => {
    it("should accept valid UUID v4", () => {
      const validUuid = "123e4567-e89b-12d3-a456-426614174000";
      const result = uuidParamSchema.safeParse({ id: validUuid });
      expect(result.success).toBe(true);
    });

    it("should reject arbitrary non-UUID strings", () => {
      const result = uuidParamSchema.safeParse({ id: "invalid-id-string" });
      expect(result.success).toBe(false);
    });
  });
});
