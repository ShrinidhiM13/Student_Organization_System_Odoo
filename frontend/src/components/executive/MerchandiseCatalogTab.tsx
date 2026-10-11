import React, { useState } from 'react';
import { ShoppingBag, PlusCircle, Edit2, Trash2, X, RotateCw } from 'lucide-react';
import { api } from '../../lib/api';
import { useUIStore } from '../../stores/uiStore';
import { ImageUpload } from '../common/ImageUpload';
import { useMerchandiseProductsQuery, useInvalidateExecutiveQueries } from '../../queries/executiveQueries';

export const MerchandiseCatalogTab: React.FC = () => {
  const { addToast } = useUIStore();
  const invalidate = useInvalidateExecutiveQueries();

  const { data: merchProducts = [], isLoading, isFetching, refetch } = useMerchandiseProductsQuery();

  const [createMerchOpen, setCreateMerchOpen] = useState(false);
  const [editingMerchId, setEditingMerchId] = useState<string | null>(null);
  const [merchName, setMerchName] = useState('');
  const [merchDescription, setMerchDescription] = useState('');
  const [merchBasePrice, setMerchBasePrice] = useState('499');
  const [merchStock, setMerchStock] = useState('50');
  const [merchImageUrl, setMerchImageUrl] = useState('');
  const [merchIsMembersOnly, setMerchIsMembersOnly] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleOpenCreateMerch = () => {
    setEditingMerchId(null);
    setMerchName('');
    setMerchDescription('');
    setMerchBasePrice('499');
    setMerchStock('50');
    setMerchImageUrl('');
    setMerchIsMembersOnly(false);
    setCreateMerchOpen(true);
  };

  const handleOpenEditMerch = (prod: any) => {
    setEditingMerchId(prod.id);
    setMerchName(prod.name || '');
    setMerchDescription(prod.description || '');
    setMerchBasePrice(String(prod.basePrice || '499'));
    setMerchStock(String(prod.variants?.[0]?.stockQuantity ?? '50'));
    setMerchImageUrl(prod.imageUrl || '');
    setMerchIsMembersOnly(!!prod.isMembersOnly);
    setCreateMerchOpen(true);
  };

  const handleSaveMerchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!merchName.trim() || !merchBasePrice) return;
    setSubmitting(true);
    try {
      const payload = {
        name: merchName.trim(),
        description: merchDescription.trim(),
        imageUrl: merchImageUrl || undefined,
        basePrice: parseFloat(merchBasePrice) || 0,
        isMembersOnly: merchIsMembersOnly,
        variants: [
          { size: 'Standard / Free Size', stockQuantity: parseInt(merchStock, 10) || 50 }
        ],
      };

      if (editingMerchId) {
        await api.put(`/merchandise/products/${editingMerchId}`, payload);
        addToast({
          type: 'success',
          title: 'Product Updated',
          message: `${merchName} updated successfully in the merchandise catalog.`,
        });
      } else {
        await api.post('/merchandise/products', payload);
        addToast({
          type: 'success',
          title: 'Merchandise Item Added',
          message: `${merchName} added to the official catalog.`,
        });
      }
      setCreateMerchOpen(false);
      invalidate.invalidateMerchandise();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Catalog Update Failed',
        message: err.response?.data?.message || 'Could not save merchandise product',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteMerch = async (productId: string, productName: string) => {
    if (!window.confirm(`Are you sure you want to remove "${productName}" from the merchandise catalog?`)) {
      return;
    }
    try {
      await api.delete(`/merchandise/products/${productId}`);
      addToast({
        type: 'success',
        title: 'Product Removed',
        message: `${productName} was removed from the merchandise catalog.`,
      });
      invalidate.invalidateMerchandise();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Deletion Failed',
        message: err.response?.data?.message || 'Could not delete product.',
      });
    }
  };

  return (
    <div className="p-6 rounded-xl bg-white border border-black space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-black flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-black" />
            Official Merchandise Catalog
          </h3>
          <p className="text-xs text-[#555555] mt-0.5">
            Manage products, set pricing, adjust campus inventory, and toggle Members Only exclusives.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="py-1.5 px-3 rounded-full border border-black/20 bg-white hover:bg-black/5 text-xs font-semibold text-black flex items-center gap-1.5 transition-all shadow-xs"
          >
            <RotateCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            onClick={handleOpenCreateMerch}
            className="py-1.5 px-3.5 rounded-full bg-black text-white hover:bg-[#6ca2fc] hover:text-black border border-black text-xs font-bold flex items-center gap-1.5 transition-all self-start sm:self-auto"
          >
            <PlusCircle className="w-4 h-4" />
            + Add Merchandise Product
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="py-12 text-center text-[#555555] text-xs">Loading merchandise catalog...</div>
      ) : merchProducts.length === 0 ? (
        <div className="py-12 text-center text-[#555555] text-xs">
          No products in merchandise catalog. Add items using the button above.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {merchProducts.map((p: any) => (
            <div
              key={p.id}
              className="p-4 rounded-xl bg-white border border-black flex flex-col justify-between space-y-3"
            >
              <div className="space-y-2">
                {p.imageUrl ? (
                  <img
                    src={p.imageUrl}
                    alt={p.name}
                    className="w-full h-32 object-cover rounded-lg border border-black"
                  />
                ) : (
                  <div className="w-full h-32 rounded-lg bg-slate-50 border border-black flex items-center justify-center text-xs text-[#555555]">
                    <ShoppingBag className="w-8 h-8 text-black/30" />
                  </div>
                )}
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-xs font-bold text-black">{p.name}</h4>
                  <span className="font-mono font-bold text-xs text-black">₹{p.basePrice}</span>
                </div>
                <p className="text-[11px] text-[#555555] line-clamp-2">{p.description}</p>
              </div>
              <div className="space-y-2 pt-2 border-t border-black">
                <div className="flex items-center justify-between">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      p.isMembersOnly
                        ? 'bg-[#ffc60a]/20 text-black border-black'
                        : 'bg-[#74ad00]/20 text-black border-black'
                    }`}
                  >
                    {p.isMembersOnly ? 'Members Only' : 'Open to All'}
                  </span>
                  <span className="text-[10px] font-mono text-[#555555]">
                    {p.variants?.[0]?.stockQuantity !== undefined
                      ? `${p.variants[0].stockQuantity} in stock`
                      : `${p.variants?.length || 1} variants`}
                  </span>
                </div>

                {/* Edit & Delete Action Buttons */}
                <div className="flex items-center gap-2 pt-1 border-t border-black/10">
                  <button
                    onClick={() => handleOpenEditMerch(p)}
                    className="flex-1 py-1 px-2.5 rounded-lg bg-black/5 hover:bg-black/10 text-black border border-black/20 text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Edit2 className="w-3 h-3 text-black" />
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteMerch(p.id, p.name)}
                    className="py-1 px-2.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors"
                    title="Delete product from catalog"
                  >
                    <Trash2 className="w-3 h-3 text-red-600" />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ================= MODAL: ADD / EDIT MERCHANDISE PRODUCT ================= */}
      {createMerchOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto">
          <div className="w-full max-w-md bg-white rounded-xl p-6 space-y-4 border border-black my-8">
            <div className="flex items-center justify-between border-b border-black pb-3">
              <h4 className="text-sm font-bold text-black flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-black" />
                {editingMerchId ? 'Edit Merchandise Product' : 'Add Merchandise Product'}
              </h4>
              <button onClick={() => setCreateMerchOpen(false)}>
                <X className="w-4 h-4 text-black" />
              </button>
            </div>

            <form onSubmit={handleSaveMerchSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-black mb-1">Product Name</label>
                <input
                  type="text"
                  required
                  value={merchName}
                  onChange={(e) => setMerchName(e.target.value)}
                  placeholder="e.g. Skyline Signature Varsity Hoodie"
                  className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-black mb-1">Description</label>
                <textarea
                  rows={2}
                  required
                  value={merchDescription}
                  onChange={(e) => setMerchDescription(e.target.value)}
                  placeholder="Fabric specs, sizing guide, and campus pickup details..."
                  className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-black mb-1">Price (₹)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={merchBasePrice}
                    onChange={(e) => setMerchBasePrice(e.target.value)}
                    placeholder="499"
                    className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black font-mono focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-black mb-1">Stock Quantity</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={merchStock}
                    onChange={(e) => setMerchStock(e.target.value)}
                    placeholder="50"
                    className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black font-mono focus:outline-none"
                  />
                </div>
              </div>

              {/* Upload Image Section */}
              <div>
                <ImageUpload
                  endpoint="/upload"
                  value={merchImageUrl}
                  onChange={setMerchImageUrl}
                  label="Product Photo / Merch Mockup (Optional)"
                  helperText="Upload official apparel or merchandise photo (Max 10MB)"
                />
              </div>

              {/* Members Only toggle button */}
              <div className="p-3 rounded-lg bg-slate-50 border border-black flex items-center justify-between">
                <div>
                  <span className="font-bold text-black block">Members Only Exclusive</span>
                  <span className="text-[11px] text-[#555555]">
                    Restricts ordering strictly to verified collegiate members.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={merchIsMembersOnly}
                  onChange={(e) => setMerchIsMembersOnly(e.target.checked)}
                  className="accent-black w-4 h-4 cursor-pointer"
                />
              </div>

              <div className="flex gap-2 pt-2 border-t border-black">
                <button
                  type="button"
                  onClick={() => setCreateMerchOpen(false)}
                  className="flex-1 py-2 rounded-full border border-black text-xs font-semibold text-black hover:bg-black hover:text-white transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2 rounded-full bg-black text-white border border-black text-xs font-bold hover:bg-[#6ca2fc] hover:text-black transition-all disabled:opacity-50"
                >
                  {submitting
                    ? 'Saving...'
                    : editingMerchId
                    ? 'Update Product'
                    : 'Save to Catalog'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
