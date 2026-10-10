"use client";

import React, { useState } from "react";
import { MerchItem } from "@/types";
import { MOCK_MERCHANDISE } from "@/lib/mocks/merchandise.mock";
import { formatCurrency } from "@/lib/utils/formatters";
import { useAuth } from "@/lib/context/AuthContext";
import {
  ShoppingBag,
  Plus,
  CheckCircle2,
  AlertTriangle,
  PackageCheck,
  Tag,
  Edit,
  Trash2,
  X,
  CreditCard,
} from "lucide-react";

export default function MerchandiseManagementPage() {
  const { currentRole } = useAuth();
  const [items, setItems] = useState<MerchItem[]>(MOCK_MERCHANDISE);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Role permissions
  const canManageMerch = ["ADMIN", "PRESIDENT", "INVENTORY_MANAGER", "TREASURER"].includes(currentRole);

  // CRUD Modals State
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MerchItem | null>(null);
  const [itemToDelete, setItemToDelete] = useState<MerchItem | null>(null);

  // Member Pre-orders State
  const [myOrders, setMyOrders] = useState<string[]>([]);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: 499,
    memberPrice: 399,
    category: "Apparel" as MerchItem["category"],
    imageUrl: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=800&q=80",
    stockS: 15,
    stockM: 30,
    stockL: 25,
    stockXL: 10,
  });

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      price: 499,
      memberPrice: 399,
      category: "Apparel",
      imageUrl: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=800&q=80",
      stockS: 15,
      stockM: 30,
      stockL: 25,
      stockXL: 10,
    });
  };

  // Adjust stock level per variant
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
    showToast(`Stock updated for size ${size}.`);
  };

  // CREATE Merch Item
  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    const newItem: MerchItem = {
      id: `merch-${Date.now()}`,
      name: formData.name.trim(),
      description: formData.description || "Official Skyline campus merchandise.",
      category: formData.category,
      price: Number(formData.price),
      memberPrice: Number(formData.memberPrice),
      imageUrl: formData.imageUrl,
      variants: [
        { size: "S", stockCount: Number(formData.stockS) },
        { size: "M", stockCount: Number(formData.stockM) },
        { size: "L", stockCount: Number(formData.stockL) },
        { size: "XL", stockCount: Number(formData.stockXL) },
      ],
      isPreorderOnly: false,
      inStock: true,
      totalSold: 0,
    };

    setItems([newItem, ...items]);
    setIsAddOpen(false);
    resetForm();
    showToast(`Merchandise "${newItem.name}" added to store!`);
  };

  // EDIT Merch Item
  const openEditModal = (item: MerchItem) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      description: item.description,
      price: item.price,
      memberPrice: item.memberPrice,
      category: item.category,
      imageUrl: item.imageUrl,
      stockS: item.variants.find((v) => v.size === "S")?.stockCount || 0,
      stockM: item.variants.find((v) => v.size === "M")?.stockCount || 0,
      stockL: item.variants.find((v) => v.size === "L")?.stockCount || 0,
      stockXL: item.variants.find((v) => v.size === "XL")?.stockCount || 0,
    });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    const updated: MerchItem = {
      ...editingItem,
      name: formData.name.trim(),
      description: formData.description,
      category: formData.category,
      price: Number(formData.price),
      memberPrice: Number(formData.memberPrice),
      imageUrl: formData.imageUrl,
      variants: [
        { size: "S", stockCount: Number(formData.stockS) },
        { size: "M", stockCount: Number(formData.stockM) },
        { size: "L", stockCount: Number(formData.stockL) },
        { size: "XL", stockCount: Number(formData.stockXL) },
      ],
    };

    setItems(items.map((i) => (i.id === updated.id ? updated : i)));
    setEditingItem(null);
    resetForm();
    showToast(`Merchandise "${updated.name}" updated!`);
  };

  // DELETE Merch Item
  const handleDeleteConfirm = () => {
    if (!itemToDelete) return;
    setItems(items.filter((i) => i.id !== itemToDelete.id));
    showToast(`Merchandise "${itemToDelete.name}" deleted.`);
    setItemToDelete(null);
  };

  // Member Order Action
  const handleOrderToggle = (itemId: string, name: string) => {
    if (myOrders.includes(itemId)) {
      setMyOrders(myOrders.filter((id) => id !== itemId));
      showToast(`Cancelled pre-order for "${name}".`);
    } else {
      setMyOrders([...myOrders, itemId]);
      showToast(`Pre-order placed for "${name}"! Pick up at Student Union store.`);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold flex items-center gap-2 animate-in fade-in shadow-sm">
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
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-[#0073E6] border border-blue-200">
              Role: {currentRole}
            </span>
          </div>
          <h1 className="text-2xl font-black text-[#102B4C] mt-1">
            Merchandise & Variant Inventory
          </h1>
          <p className="text-xs text-slate-600">
            {canManageMerch
              ? "Full CRUD authorized: Add new products, adjust variant stock counts, edit pricing, and manage inventory."
              : "Browse official campus merchandise, enjoy student member discounts, and place pre-orders."}
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {canManageMerch && (
            <button
              onClick={() => {
                resetForm();
                setIsAddOpen(true);
              }}
              className="px-4 py-2.5 rounded-xl bg-[#0073E6] hover:bg-[#005bb5] text-white text-xs font-bold shadow-md flex items-center gap-2 transition-all transform active:scale-95 shadow-blue-500/20"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Product</span>
            </button>
          )}

          <span className="px-3.5 py-2 rounded-xl bg-blue-50 text-[#0073E6] border border-blue-200 text-xs font-bold">
            Total Inventory: {items.reduce((acc, it) => acc + it.variants.reduce((vAcc, v) => vAcc + v.stockCount, 0), 0)} Units
          </span>
        </div>
      </div>

      {/* Items Grid with CRUD Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((item) => {
          const totalStock = item.variants.reduce((acc, v) => acc + v.stockCount, 0);
          const hasOrdered = myOrders.includes(item.id);

          return (
            <div
              key={item.id}
              className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow"
            >
              <div>
                <div className="h-52 w-full relative bg-slate-100">
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-md text-xs font-black text-[#102B4C] shadow-sm">
                    {formatCurrency(item.price)}
                    <span className="text-[10px] text-emerald-600 font-bold block">
                      Member: {formatCurrency(item.memberPrice)}
                    </span>
                  </div>

                  {/* Top Right CRUD Action Buttons for Authorized Roles */}
                  {canManageMerch && (
                    <div className="absolute top-3 right-3 flex items-center gap-1.5">
                      <button
                        onClick={() => openEditModal(item)}
                        className="p-1.5 rounded-xl bg-white/95 hover:bg-white text-slate-700 hover:text-[#0073E6] shadow-sm transition-all text-xs font-bold flex items-center gap-1"
                        title="Edit Product"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        <span className="text-[10px]">Edit</span>
                      </button>
                      <button
                        onClick={() => setItemToDelete(item)}
                        className="p-1.5 rounded-xl bg-white/95 hover:bg-white text-rose-600 shadow-sm transition-all text-xs font-bold flex items-center gap-1"
                        title="Delete Product"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span className="text-[10px]">Delete</span>
                      </button>
                    </div>
                  )}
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

                    <div className="grid grid-cols-4 gap-2 text-center text-xs">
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

                          {canManageMerch && (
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
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Card Actions */}
              <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-slate-600">
                <span>Sales: {item.totalSold} units</span>

                <button
                  onClick={() => handleOrderToggle(item.id, item.name)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    hasOrdered
                      ? "bg-emerald-100 text-emerald-800 hover:bg-rose-100 hover:text-rose-800"
                      : "bg-[#0073E6] text-white hover:bg-[#005bb5]"
                  }`}
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>{hasOrdered ? "Pre-ordered (Cancel)" : "Pre-order Now"}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* ADD MERCHANDISE MODAL */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h2 className="text-lg font-black text-[#102B4C] flex items-center gap-2">
                <Plus className="w-5 h-5 text-[#0073E6]" />
                <span>Add New Campus Merchandise</span>
              </h2>
              <button
                onClick={() => setIsAddOpen(false)}
                className="p-1 rounded-xl hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4 pt-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Product Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Skyline Heritage Crewneck"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:border-[#0073E6] outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:border-[#0073E6] outline-none"
                  >
                    <option value="Apparel">Apparel</option>
                    <option value="Accessory">Accessory</option>
                    <option value="Stationery">Stationery</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">General Price (₹)</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:border-[#0073E6] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Member Price (₹)</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={formData.memberPrice}
                  onChange={(e) => setFormData({ ...formData, memberPrice: Number(e.target.value) })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:border-[#0073E6] outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-700">Initial Stock by Size</label>
                <div className="grid grid-cols-4 gap-2">
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold">Size S</span>
                    <input
                      type="number"
                      min="0"
                      value={formData.stockS}
                      onChange={(e) => setFormData({ ...formData, stockS: Number(e.target.value) })}
                      className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold">Size M</span>
                    <input
                      type="number"
                      min="0"
                      value={formData.stockM}
                      onChange={(e) => setFormData({ ...formData, stockM: Number(e.target.value) })}
                      className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold">Size L</span>
                    <input
                      type="number"
                      min="0"
                      value={formData.stockL}
                      onChange={(e) => setFormData({ ...formData, stockL: Number(e.target.value) })}
                      className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold">Size XL</span>
                    <input
                      type="number"
                      min="0"
                      value={formData.stockXL}
                      onChange={(e) => setFormData({ ...formData, stockXL: Number(e.target.value) })}
                      className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Material, fit, colorways..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:border-[#0073E6] outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#0073E6] text-white text-xs font-bold hover:bg-[#005bb5] shadow-md shadow-blue-500/20"
                >
                  Add Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT MERCHANDISE MODAL */}
      {editingItem && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h2 className="text-lg font-black text-[#102B4C] flex items-center gap-2">
                <Edit className="w-5 h-5 text-[#0073E6]" />
                <span>Edit Product Details</span>
              </h2>
              <button
                onClick={() => setEditingItem(null)}
                className="p-1 rounded-xl hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4 pt-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Product Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:border-[#0073E6] outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">General Price (₹)</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:border-[#0073E6] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Member Price (₹)</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formData.memberPrice}
                    onChange={(e) => setFormData({ ...formData, memberPrice: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:border-[#0073E6] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:border-[#0073E6] outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#0073E6] text-white text-xs font-bold hover:bg-[#005bb5] shadow-md shadow-blue-500/20"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION DIALOG */}
      {itemToDelete && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95 text-center">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 mx-auto flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900">Delete Product?</h3>
              <p className="text-xs text-slate-500 mt-1">
                Are you sure you want to remove <span className="font-bold text-slate-800">"{itemToDelete.name}"</span> from the store?
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => setItemToDelete(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-md shadow-rose-500/20"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
