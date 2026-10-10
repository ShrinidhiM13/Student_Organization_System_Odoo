import React from 'react';
import { ShoppingBag, Sparkles, MapPin } from 'lucide-react';
import { useUIStore } from '../../stores/uiStore';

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

  const totalStock = item.variants?.reduce((sum, v: any) => sum + (v.stockQuantity ?? v.stock ?? 0), 0) ?? 0;
  const isOutOfStock = totalStock <= 0;
  const collectionPoint = item.campusCollectionPoint || 'SAC Student Store Desk';
  const categoryName = item.category || 'Official Swag';

  return (
    <div className="group rounded-2xl bg-white border border-campus-border shadow-sm hover:shadow-xl hover:border-slate-300 transition-all duration-300 overflow-hidden flex flex-col">
      <div className="relative h-56 w-full bg-slate-100 overflow-hidden">
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={item.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-slate-100 text-slate-300">
            <ShoppingBag className="w-16 h-16" />
          </div>
        )}

        <div className="absolute top-3 left-3">
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-white/95 backdrop-blur-md text-campus-slate shadow-sm">
            {categoryName}
          </span>
        </div>

        {isOutOfStock ? (
          <div className="absolute top-3 right-3 bg-rose-600 text-white px-2 py-0.5 rounded-full text-[10px] font-bold uppercase">
            Sold Out
          </div>
        ) : (
          <div className="absolute top-3 right-3 bg-emerald-600 text-white px-2 py-0.5 rounded-full text-[10px] font-bold uppercase">
            In Stock ({totalStock})
          </div>
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="text-base font-bold text-campus-slate group-hover:text-campus-blue transition-colors line-clamp-1">
            {item.name}
          </h3>
          <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
            {item.description}
          </p>

          <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">Pickup: {collectionPoint}</span>
          </div>

          {/* Sizes available */}
          <div className="mt-3 flex items-center gap-1.5">
            <span className="text-[11px] text-slate-400 font-medium">Sizes:</span>
            <div className="flex gap-1">
              {item.variants?.map((v: any) => {
                const stock = v.stockQuantity ?? v.stock ?? 0;
                return (
                  <span
                    key={v.id}
                    className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                      stock > 0
                        ? 'bg-slate-100 text-slate-700'
                        : 'bg-slate-50 text-slate-300 line-through'
                    }`}
                  >
                    {v.size}
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400">Price</span>
            <p className="text-base font-bold font-mono text-campus-slate">
              ₹{Number(item.basePrice).toLocaleString('en-IN')}
            </p>
          </div>

          <button
            onClick={() => setSelectedMerchItem(item)}
            disabled={isOutOfStock}
            className="py-2 px-4 rounded-xl bg-campus-blue hover:bg-campus-blue-hover text-white text-xs font-bold transition-all shadow-sm shadow-campus-blue/20 disabled:opacity-40"
          >
            Order Now
          </button>
        </div>
      </div>
    </div>
  );
};
