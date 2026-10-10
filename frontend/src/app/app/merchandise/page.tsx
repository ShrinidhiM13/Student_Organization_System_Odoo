"use client";

import React, { useState } from "react";
import { MerchItem } from "@/types";
import { MOCK_MERCHANDISE } from "@/lib/mocks/merchandise.mock";
import { formatCurrency } from "@/lib/utils/formatters";
import {
  ShoppingBag,
  Plus,
  CheckCircle2,
  AlertTriangle,
  PackageCheck,
  DollarSign,
  Tag,
} from "lucide-react";

export default function MerchandiseManagementPage() {
  const [items, setItems] = useState<MerchItem[]>(MOCK_MERCHANDISE);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleAdjustStock = (itemId: string, size: string, delta: number) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id === itemId) {
          const updatedVariants = item.variants.map((v) =>
            v.size === size ? { ...v, stockCount: Math.max(0, v.stockCount + delta) } : v
          );
          return { ...item, variants: updatedVariants };
        }
        return item;
      })
    );
    setToastMessage(`Stock updated for size ${size}.`);
    setTimeout(() => setToastMessage(null), 3000);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-amber-100 text-amber-900">
              Core Module
            </span>
            <span className="text-xs font-semibold text-slate-500">
              Campus Store
            </span>
          </div>
          <h1 className="text-2xl font-black text-[#102B4C] mt-1">
            Merchandise & Variant Inventory
          </h1>
          <p className="text-xs text-slate-600">
            Collect pre-orders, automate member discounts, and track real-time stock levels across all apparel sizes.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3.5 py-1.5 rounded-xl bg-blue-50 text-[#0879E8] border border-blue-200 text-xs font-bold">
            Total Apparel Sold: 452 Units
          </span>
        </div>
      </div>

      {/* Items Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((item) => {
          const totalStock = item.variants.reduce((acc, v) => acc + v.stockCount, 0);

          return (
            <div
              key={item.id}
              className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="h-52 w-full relative">
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-md text-xs font-black text-[#102B4C] shadow-sm">
                    {formatCurrency(item.price)}
                    <span className="text-[10px] text-emerald-600 font-bold block">
                      Member: {formatCurrency(item.memberPrice)}
                    </span>
                  </div>
                </div>

                <div className="p-6 space-y-4">
                  <div>
                    <h3 className="text-base font-extrabold text-[#102B4C] leading-snug">
                      {item.name}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-2 mt-1">
                      {item.description}
                    </p>
                  </div>

                  {/* Size Variants Grid */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                      <span>Size Inventory Levels</span>
                      <span>Total Stock: {totalStock}</span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-center text-xs">
                      {item.variants.map((v) => (
                        <div
                          key={v.size}
                          className="p-2 rounded-xl bg-slate-50 border border-slate-200 space-y-1"
                        >
                          <span className="font-extrabold text-slate-900 block">
                            Size {v.size}
                          </span>
                          <span
                            className={`text-xs font-bold block ${
                              v.stockCount <= 5 ? "text-amber-600" : "text-slate-600"
                            }`}
                          >
                            {v.stockCount} left
                          </span>
                          <div className="flex items-center justify-center gap-1 pt-1">
                            <button
                              onClick={() => handleAdjustStock(item.id, v.size, -1)}
                              disabled={v.stockCount === 0}
                              className="w-5 h-5 rounded bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 font-bold disabled:opacity-40"
                              title="Decrease stock"
                            >
                              -
                            </button>
                            <button
                              onClick={() => handleAdjustStock(item.id, v.size, 1)}
                              className="w-5 h-5 rounded bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 font-bold"
                              title="Increase stock"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-slate-600">
                <span>Lifetime Sales: {item.totalSold} sold</span>
                <span className="text-emerald-700 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Online Store Live
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
