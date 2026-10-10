import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../../src/app";
import { financeService } from "../../src/modules/finance/finance.service";
import { expensesService } from "../../src/modules/expenses/expenses.service";
import { env } from "../../src/config/env";
import { Prisma } from "@prisma/client";
import { ForbiddenError } from "../../src/shared/errors/forbidden-error";

describe("Finance & Expense Management Integration Tests", () => {
  const treasurerToken = jwt.sign(
    {
      userId: "treasurer-1",
      email: "treasurer@campus.edu",
      roles: ["TREASURER"],
      permissions: [],
    },
    env.JWT_SECRET,
    { expiresIn: "15m" }
  );

  const memberToken = jwt.sign(
    {
      userId: "member-1",
      email: "member@campus.edu",
      roles: ["MEMBER"],
      permissions: [],
    },
    env.JWT_SECRET,
    { expiresIn: "15m" }
  );

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("Finance Module (/api/v1/finance)", () => {
    it("should allow TREASURER to record transaction (201)", async () => {
      vi.spyOn(financeService, "recordTransaction").mockResolvedValueOnce({
        id: "tx-1",
        transactionNumber: "TX-123456",
        type: "INCOME",
        category: "DONATION",
        amount: new Prisma.Decimal(1500),
        description: "Alumni grant donation",
        referenceType: "MANUAL",
        referenceId: null,
        date: new Date(),
        recordedBy: "treasurer-1",
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const res = await request(app)
        .post("/api/v1/finance/transactions")
        .set("Authorization", `Bearer ${treasurerToken}`)
        .send({
          type: "INCOME",
          category: "DONATION",
          amount: 1500,
          description: "Alumni grant donation",
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.transactionNumber).toBe("TX-123456");
    });

    it("should reject standard member from finance summary (403)", async () => {
      const res = await request(app)
        .get("/api/v1/finance/summary")
        .set("Authorization", `Bearer ${memberToken}`);

      expect(res.status).toBe(403);
    });

    it("should return finance summary for TREASURER (200)", async () => {
      vi.spyOn(financeService, "getFinanceSummary").mockResolvedValueOnce({
        totalIncome: 10000,
        totalExpense: 4000,
        netBalance: 6000,
        breakdown: [
          { type: "INCOME", category: "TICKET", amount: 6000, count: 20 },
          { type: "INCOME", category: "MEMBERSHIP", amount: 4000, count: 10 },
          { type: "EXPENSE", category: "EVENT_EXPENSE", amount: 4000, count: 5 },
        ],
      });

      const res = await request(app)
        .get("/api/v1/finance/summary")
        .set("Authorization", `Bearer ${treasurerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.netBalance).toBe(6000);
    });
  });

  describe("Expense Reimbursement Workflow (/api/v1/expenses)", () => {
    it("should allow any member to submit reimbursement claim (201)", async () => {
      vi.spyOn(expensesService, "submitExpense").mockResolvedValueOnce({
        id: "exp-1",
        title: "Workshop Supplies",
        description: "Markers and whiteboard paper for hackathon",
        category: "SUPPLIES",
        amount: new Prisma.Decimal(75),
        receiptUrl: "https://example.com/receipt.pdf",
        requestedByUserId: "member-1",
        status: "PENDING",
        approvedByUserId: null,
        approvedAt: null,
        rejectionReason: null,
        paidAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const res = await request(app)
        .post("/api/v1/expenses")
        .set("Authorization", `Bearer ${memberToken}`)
        .send({
          title: "Workshop Supplies",
          description: "Markers and whiteboard paper for hackathon",
          category: "SUPPLIES",
          amount: 75,
          receiptUrl: "https://example.com/receipt.pdf",
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe("PENDING");
    });

    it("should strictly prevent self-approval of reimbursement claims (403)", async () => {
      vi.spyOn(expensesService, "approveExpense").mockRejectedValueOnce(
        new ForbiddenError("You cannot approve your own expense reimbursement request")
      );

      const res = await request(app)
        .patch("/api/v1/expenses/11111111-1111-1111-1111-111111111111/approve")
        .set("Authorization", `Bearer ${treasurerToken}`);

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
      expect(res.body.error.message).toContain("cannot approve your own");
    });

    it("should allow TREASURER to approve distinct user expense claim (200)", async () => {
      vi.spyOn(expensesService, "approveExpense").mockResolvedValueOnce({
        id: "exp-1",
        title: "Workshop Supplies",
        description: "Markers and whiteboard paper",
        category: "SUPPLIES",
        amount: new Prisma.Decimal(75),
        receiptUrl: null,
        requestedByUserId: "member-1",
        status: "APPROVED",
        approvedByUserId: "treasurer-1",
        approvedAt: new Date(),
        rejectionReason: null,
        paidAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const res = await request(app)
        .patch("/api/v1/expenses/11111111-1111-1111-1111-111111111111/approve")
        .set("Authorization", `Bearer ${treasurerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe("APPROVED");
    });
  });
});
