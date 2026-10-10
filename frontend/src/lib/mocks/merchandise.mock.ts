import { MerchItem } from "@/types";

export const MOCK_MERCHANDISE: MerchItem[] = [
  {
    id: "merch-01",
    name: "Skyline Heritage Heavyweight Varsity Hoodie",
    description: "Premium 380gsm bio-washed cotton hoodie featuring embroidered collegiate crest, double-lined hood, and kangaroo pouch. The official club uniform.",
    price: 899,
    memberPrice: 749,
    imageUrl: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=800&q=80",
    totalSold: 148,
    inStock: true,
    variants: [
      { size: "S", stockCount: 12 },
      { size: "M", stockCount: 24 },
      { size: "L", stockCount: 18 },
      { size: "XL", stockCount: 8 },
      { size: "2XL", stockCount: 4 },
    ],
  },
  {
    id: "merch-02",
    name: "Skyline Tech Club 2026 Edition Tee",
    description: "100% combed cotton jersey t-shirt with screen-printed Skyline typography on left chest and back.",
    price: 399,
    memberPrice: 299,
    imageUrl: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80",
    totalSold: 215,
    inStock: true,
    variants: [
      { size: "XS", stockCount: 5 },
      { size: "S", stockCount: 20 },
      { size: "M", stockCount: 35 },
      { size: "L", stockCount: 22 },
      { size: "XL", stockCount: 14 },
    ],
  },
  {
    id: "merch-03",
    name: "Skyline Insulated Stainless Flask (750ml)",
    description: "Double-walled vacuum insulated flask keeping beverages cold for 24 hours. Matte black laser-engraved edition.",
    price: 449,
    memberPrice: 349,
    imageUrl: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80",
    totalSold: 89,
    inStock: true,
    variants: [
      { size: "M", stockCount: 42 },
    ],
  },
];
