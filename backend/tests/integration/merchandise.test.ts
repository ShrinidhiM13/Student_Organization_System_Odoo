import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../../src/app";
import { merchandiseService } from "../../src/modules/merchandise/merchandise.service";
import { env } from "../../src/config/env";
import { Prisma } from "@prisma/client";
import { BadRequestError } from "../../src/shared/errors/bad-request-error";

describe("Merchandise & Inventory Integration Tests", () => {
  const inventoryManagerToken = jwt.sign(
    {
      userId: "inv-1",
      email: "inventory@campus.edu",
      roles: ["INVENTORY_MANAGER"],
      permissions: [],
    },
    env.JWT_SECRET,
    { expiresIn: "15m" }
  );

  const memberToken = jwt.sign(
    {
      userId: "user-1",
      email: "member@campus.edu",
      roles: ["MEMBER"],
      permissions: [],
    },
    env.JWT_SECRET,
    { expiresIn: "15m" }
  );

  const validProductId = "11111111-1111-1111-1111-111111111111";
  const validVariantId = "22222222-2222-2222-2222-222222222222";

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("POST /api/v1/merchandise/products", () => {
    it("should allow INVENTORY_MANAGER to create a merchandise product (201)", async () => {
      vi.spyOn(merchandiseService, "createProduct").mockResolvedValueOnce({
        id: validProductId,
        name: "Skyline Org Hoodie",
        description: "Premium fleece hoodie with embroidered crest",
        category: "APPAREL",
        basePrice: new Prisma.Decimal(800),
        imageUrl: "https://example.com/hoodie.jpg",
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const res = await request(app)
        .post("/api/v1/merchandise/products")
        .set("Authorization", `Bearer ${inventoryManagerToken}`)
        .send({
          name: "Skyline Org Hoodie",
          description: "Premium fleece hoodie with embroidered crest",
          category: "APPAREL",
          basePrice: 800,
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.name).toBe("Skyline Org Hoodie");
    });
  });

  describe("POST /api/v1/merchandise/products/:id/variants", () => {
    it("should allow INVENTORY_MANAGER to add product variant with stock (201)", async () => {
      vi.spyOn(merchandiseService, "addVariant").mockResolvedValueOnce({
        id: validVariantId,
        productId: validProductId,
        name: "Size L - Navy Blue",
        sku: "HD-NVY-L",
        price: new Prisma.Decimal(850),
        stockQuantity: 25,
        reservedQuantity: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const res = await request(app)
        .post(`/api/v1/merchandise/products/${validProductId}/variants`)
        .set("Authorization", `Bearer ${inventoryManagerToken}`)
        .send({
          name: "Size L - Navy Blue",
          sku: "HD-NVY-L",
          price: 850,
          stockQuantity: 25,
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.sku).toBe("HD-NVY-L");
      expect(res.body.data.stockQuantity).toBe(25);
    });
  });

  describe("PATCH /api/v1/merchandise/variants/:variantId/stock", () => {
    it("should allow INVENTORY_MANAGER to adjust stock levels (200)", async () => {
      vi.spyOn(merchandiseService, "adjustStock").mockResolvedValueOnce({
        id: validVariantId,
        productId: validProductId,
        name: "Size L - Navy Blue",
        sku: "HD-NVY-L",
        price: new Prisma.Decimal(850),
        stockQuantity: 35,
        reservedQuantity: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const res = await request(app)
        .patch(`/api/v1/merchandise/variants/${validVariantId}/stock`)
        .set("Authorization", `Bearer ${inventoryManagerToken}`)
        .send({ adjustment: 10 });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.stockQuantity).toBe(35);
    });
  });

  describe("POST /api/v1/merchandise/orders", () => {
    it("should allow authenticated member to place merchandise order (201)", async () => {
      vi.spyOn(merchandiseService, "placeOrder").mockResolvedValueOnce({
        id: "ord-mer-1",
        orderNumber: "MER-123456",
        userId: "user-1",
        totalAmount: new Prisma.Decimal(1700),
        status: "PAID",
        shippingAddress: "Hostel Block 3, Room 102",
        paymentId: "pay-1",
        createdAt: new Date(),
        updatedAt: new Date(),
        items: [
          {
            id: "item-1",
            orderId: "ord-mer-1",
            variantId: validVariantId,
            quantity: 2,
            unitPrice: new Prisma.Decimal(850),
            variant: {
              name: "Size L - Navy Blue",
              product: { name: "Skyline Org Hoodie" },
            } as any,
          },
        ],
      });

      const res = await request(app)
        .post("/api/v1/merchandise/orders")
        .set("Authorization", `Bearer ${memberToken}`)
        .send({
          items: [{ variantId: validVariantId, quantity: 2 }],
          shippingAddress: "Hostel Block 3, Room 102",
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.orderNumber).toBe("MER-123456");
    });

    it("should reject order if insufficient stock (400)", async () => {
      vi.spyOn(merchandiseService, "placeOrder").mockRejectedValueOnce(
        new BadRequestError("Insufficient stock for 'Skyline Org Hoodie - Size L - Navy Blue'")
      );

      const res = await request(app)
        .post("/api/v1/merchandise/orders")
        .set("Authorization", `Bearer ${memberToken}`)
        .send({
          items: [{ variantId: validVariantId, quantity: 15 }],
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe("BAD_REQUEST");
    });
  });
});
