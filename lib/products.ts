export type Product = {
  id: string;
  title: string;
  description: string;
  price: number; // MXN
  image: string;
  emoji: string;
  gradient: string;
};

export const PRODUCTS: Product[] = [
  {
    id: "vf-hoodie",
    title: "Hoodie VForge",
    description: "Sudadera premium algodón orgánico, bordado VForge.",
    price: 899,
    image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800&q=80",
    emoji: "🧥",
    gradient: "linear-gradient(135deg,#2563eb,#7c3aed)"
  },
  {
    id: "vf-cap",
    title: "Gorra Forge",
    description: "Gorra snapback negra con logo metálico.",
    price: 349,
    image: "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=800&q=80",
    emoji: "🧢",
    gradient: "linear-gradient(135deg,#06b6d4,#2563eb)"
  },
  {
    id: "vf-mug",
    title: "Taza Térmica",
    description: "Taza térmica 450ml, acero inoxidable, 12h caliente.",
    price: 449,
    image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=800&q=80",
    emoji: "☕",
    gradient: "linear-gradient(135deg,#7c3aed,#dc2626)"
  },
  {
    id: "vf-tee",
    title: "Playera Momentum",
    description: "Playera 100% algodón peinado, corte unisex.",
    price: 499,
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80",
    emoji: "👕",
    gradient: "linear-gradient(135deg,#16a34a,#06b6d4)"
  }
];
