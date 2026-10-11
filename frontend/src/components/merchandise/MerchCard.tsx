import React from 'react';
import { ShoppingBag, MapPin } from 'lucide-react';
import { useUIStore } from '../../stores/uiStore';
import { useAuthStore } from '../../stores/authStore';

export interface MerchVariant {
  id: string;
  size: string;
  color?: string;
  stock: number;
}

export interface MerchItem {
  id: string;
  name: string;
  description: string;
  basePrice: number | string;
  category: string;
  imageUrl?: string;
  campusCollectionPoint: string;
  variants: MerchVariant[];
}

interface MerchCardProps {
  item: MerchItem;
}

export const MerchCard: React.FC<MerchCardProps> = ({ item }) => {
  const { setSelectedMerchItem } = useUIStore();
  const { user, activeRole, isAuthenticated } = useAuthStore();

  const isMember = isAuthenticated && !!(
    user?.role === 'MEMBER' ||
    activeRole === 'MEMBER' ||
    user?.isStudentVerified ||
    user?.membershipStatus === 'ACTIVE' ||
    user?.studentApplication?.status === 'APPROVED'
  );

  const basePrice = Number(item.basePrice);
  const discountPercent = (user as any)?.merchDiscountPercent || 20;
  const memberPrice = Math.round(basePrice * (1 - discountPercent / 100));

  const totalStock = item.variants?.reduce((sum, v: any) => sum + (v.stockQuantity ?? v.stock ?? 0), 0) ?? 0;
  const isOutOfStock = totalStock <= 0;
  const collectionPoint = item.campusCollectionPoint || 'Student Store Desk, Central Quadrangle';
  const categoryName = item.category || 'Official Swag';

  return (
    <div className="group rounded-2xl bg-white border border-black/10 hover:border-black/25 shadow-card hover:shadow-card-hover transition-all duration-300 ease-out overflow-hidden flex flex-col">
      <div className="relative h-56 w-full bg-[#f8fafc] overflow-hidden border-b border-black/10 flex items-center justify-center">
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={item.name}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-[#f8fafc] text-black/20">
            <ShoppingBag className="w-16 h-16 stroke-[1.2]" />
          </div>
        )}

        <div className="absolute top-3 left-3 pointer-events-none">
          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/95 backdrop-blur-xs text-black border border-black/15 shadow-sm">
            {categoryName}
          </span>
        </div>

        {isOutOfStock ? (
          <div className="absolute top-3 right-3 bg-red-mid text-white px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border border-black/10 shadow-sm">
            Sold Out
          </div>
        ) : (
          <div className="absolute top-3 right-3 bg-green-mid/10 text-green-mid border border-green-mid/20 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase backdrop-blur-xs shadow-sm">
            In Stock ({totalStock})
          </div>
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="text-base font-bold text-black transition-colors line-clamp-1">
            {item.name}
          </h3>
          <p className="text-xs text-[#555555] mt-1 line-clamp-2 leading-relaxed">
            {item.description}
          </p>

          <div className="mt-3.5 flex items-center gap-1.5 text-xs text-[#555555]">
            <MapPin className="w-3.5 h-3.5 text-black shrink-0" />
            <span className="truncate">Pickup: {collectionPoint}</span>
          </div>

          {/* Sizes available */}
          <div className="mt-3.5 flex items-center gap-2">
            <span className="text-[11px] text-[#555555] font-medium">Sizes:</span>
            <div className="flex gap-1.5 flex-wrap">
              {item.variants?.map((v: any) => {
                const stock = v.stockQuantity ?? v.stock ?? 0;
                return (
                  <span
                    key={v.id}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold border transition-colors ${
                      stock > 0
                        ? 'bg-[#fafafa] text-black border-black/15'
                        : 'bg-white text-black/30 border-black/5 line-through'
                    }`}
                  >
                    {v.size}
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-4 pt-3.5 border-t border-black/10 flex items-center justify-between">
          <div>
            <div className="text-[10px] text-[#555555] uppercase font-semibold">
              {isMember ? 'Member Price' : 'Base Price'}
            </div>
            <div className="text-base font-bold font-mono text-black">
              {isMember ? `₹${memberPrice}` : `₹${basePrice}`}
              {isMember && (
                <span className="ml-1 text-[10px] text-green-mid font-sans font-semibold">
                  (Member Rate)
                </span>
              )}
            </div>
          </div>

          <button
            onClick={() => setSelectedMerchItem(item)}
            disabled={isOutOfStock}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all border border-black/15 shadow-sm ${
              isOutOfStock
                ? 'bg-[#fafafa] text-[#555555] cursor-not-allowed border-black/10'
                : 'bg-accent hover:bg-accent/90 text-black'
            }`}
          >
            {isOutOfStock ? 'Sold Out' : 'Order Swag'}
          </button>
        </div>
      </div>
    </div>
  );
};
