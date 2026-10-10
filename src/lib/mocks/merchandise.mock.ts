import { MerchItem } from "@/types";

export const MOCK_MERCHANDISE: MerchItem[] = [
  {
    id: "merch-01",
    name: "Skyline Heritage Heavyweight Varsity Hoodie",
    description: "Premium 450gsm organic cotton hoodie featuring embroidered collegiate crest, double-lined hood, and kangaroo pouch. The official club uniform.",
    price: 45,
    memberPrice: 35,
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
    name: "Skyline Minimalist Vintage Campus Tee",
    description: "100% combed cotton jersey t-shirt with screen-printed Skyline typography on left chest and back.",
    price: 22,
    memberPrice: 16,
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
    name: "Skyline Heavy Canvas Daily Tote",
    description: "Reinforced stitched handles with internal key pocket. Fits a 16-inch laptop and textbooks with ease.",
    price: 15,
    memberPrice: 10,
    imageUrl: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80",
    totalSold: 89,
    inStock: true,
    variants: [
      { size: "M", stockCount: 42 },
    ],
  },
];
