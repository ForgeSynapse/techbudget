import { Computer } from "@/types/computer";

export const mockComputers: Computer[] = [
  {
    id: "1",
    name: "ThinkPad E14",
    brand: "Lenovo",
    price: 649,
    image: "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=500&q=80",
    specs: {
      processor: "Intel i5-1235U",
      ram: "16GB DDR4",
      storage: "512GB SSD",
      display: "14\" FHD",
      graphics: "Intel Iris Xe"
    },
    seller: "TechStore",
    discount: 15
  },
  {
    id: "2",
    name: "MacBook Air M2",
    brand: "Apple",
    price: 999,
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&q=80",
    specs: {
      processor: "Apple M2",
      ram: "8GB Unified",
      storage: "256GB SSD",
      display: "13.6\" Retina",
      graphics: "M2 8-core"
    },
    seller: "AppleStore",
    discount: 10
  },
  {
    id: "3",
    name: "HP Pavilion 15",
    brand: "HP",
    price: 549,
    image: "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=500&q=80",
    specs: {
      processor: "AMD Ryzen 5",
      ram: "8GB DDR4",
      storage: "512GB SSD",
      display: "15.6\" FHD",
      graphics: "AMD Radeon"
    },
    seller: "BestBuy",
    discount: 20
  },
  {
    id: "4",
    name: "Dell XPS 13",
    brand: "Dell",
    price: 899,
    image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500&q=80",
    specs: {
      processor: "Intel i7-1255U",
      ram: "16GB LPDDR5",
      storage: "512GB SSD",
      display: "13.4\" FHD+",
      graphics: "Intel Iris Xe"
    },
    seller: "Dell Direct",
    discount: 12
  },
  {
    id: "5",
    name: "ASUS VivoBook",
    brand: "ASUS",
    price: 479,
    image: "https://images.unsplash.com/photo-1587614382346-4ec70e388b28?w=500&q=80",
    specs: {
      processor: "Intel i3-1215U",
      ram: "8GB DDR4",
      storage: "256GB SSD",
      display: "15.6\" FHD",
      graphics: "Intel UHD"
    },
    seller: "Amazon",
    discount: 25
  },
  {
    id: "6",
    name: "Acer Aspire 5",
    brand: "Acer",
    price: 599,
    image: "https://images.unsplash.com/photo-1484788984921-03950022c9ef?w=500&q=80",
    specs: {
      processor: "Intel i5-1235U",
      ram: "12GB DDR4",
      storage: "512GB SSD",
      display: "15.6\" FHD",
      graphics: "Intel Iris Xe"
    },
    seller: "Walmart",
    discount: 18
  }
];
