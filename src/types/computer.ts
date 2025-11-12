export interface Review {
  id: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
  verified: boolean;
}

export interface Computer {
  id: string;
  name: string;
  brand: string;
  price: number;
  image: string;
  images?: string[]; // Additional product images for gallery
  specs: {
    processor: string;
    ram: string;
    storage: string;
    display: string;
    graphics: string;
    weight?: string;
    battery?: string;
    ports?: string;
  };
  seller: string;
  discount?: number;
  rating: number; // Average rating (1-5)
  reviewCount: number; // Number of reviews
  reviews?: Review[]; // Detailed reviews
  stock: number; // Available quantity
  description?: string; // Detailed product description
  features?: string[]; // Key features list
  category?: string; // e.g., "Laptop", "Desktop", "2-in-1"
  bestSeller?: boolean;
  shippingDays?: number; // Estimated shipping time
}
