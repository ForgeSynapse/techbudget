import { Computer } from "@/types/computer";

export const mockComputers: Computer[] = [
  {
    id: "1",
    name: "ThinkPad E14",
    brand: "Lenovo",
    price: 649,
    image: "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=500&q=80",
    images: [
      "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=500&q=80",
      "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=500&q=80",
      "https://images.unsplash.com/photo-1484788984921-03950022c9ef?w=500&q=80"
    ],
    specs: {
      processor: "Intel i5-1235U",
      ram: "16GB DDR4",
      storage: "512GB SSD",
      display: "14\" FHD",
      graphics: "Intel Iris Xe",
      weight: "3.3 lbs",
      battery: "Up to 10 hours",
      ports: "2x USB-A, 2x USB-C, HDMI, Audio Jack"
    },
    seller: "TechStore",
    discount: 15,
    rating: 4.5,
    reviewCount: 128,
    stock: 15,
    category: "Laptop",
    bestSeller: true,
    shippingDays: 2,
    description: "The Lenovo ThinkPad E14 is a reliable business laptop that combines performance, durability, and security. Perfect for professionals and students alike.",
    features: [
      "Military-grade durability (MIL-STD-810H tested)",
      "Ergonomic keyboard with spill-resistant design",
      "Enhanced security with fingerprint reader",
      "Lightweight and portable at 3.3 lbs",
      "All-day battery life for productivity on the go"
    ],
    reviews: [
      {
        id: "r1-1",
        userName: "Sarah M.",
        rating: 5,
        comment: "Perfect laptop for work! The keyboard is excellent and battery life is great.",
        date: "2025-01-05",
        verified: true
      },
      {
        id: "r1-2",
        userName: "Mike D.",
        rating: 4,
        comment: "Solid build quality and good performance. Wish it had a better webcam though.",
        date: "2024-12-28",
        verified: true
      },
      {
        id: "r1-3",
        userName: "Jennifer L.",
        rating: 5,
        comment: "Best value for money. Handles all my business applications smoothly.",
        date: "2024-12-15",
        verified: false
      }
    ]
  },
  {
    id: "2",
    name: "MacBook Air M2",
    brand: "Apple",
    price: 999,
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&q=80",
    images: [
      "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&q=80",
      "https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=500&q=80",
      "https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=500&q=80"
    ],
    specs: {
      processor: "Apple M2",
      ram: "8GB Unified",
      storage: "256GB SSD",
      display: "13.6\" Retina",
      graphics: "M2 8-core",
      weight: "2.7 lbs",
      battery: "Up to 18 hours",
      ports: "2x Thunderbolt, MagSafe 3, Audio Jack"
    },
    seller: "AppleStore",
    discount: 10,
    rating: 4.8,
    reviewCount: 342,
    stock: 8,
    category: "Laptop",
    bestSeller: true,
    shippingDays: 1,
    description: "The MacBook Air with M2 chip delivers exceptional performance and all-day battery life in an incredibly thin and light design. Perfect for creative professionals and power users.",
    features: [
      "Apple M2 chip for blazing-fast performance",
      "Stunning 13.6-inch Liquid Retina display",
      "Up to 18 hours of battery life",
      "Fanless design for silent operation",
      "MagSafe charging and two Thunderbolt ports"
    ],
    reviews: [
      {
        id: "r2-1",
        userName: "Alex T.",
        rating: 5,
        comment: "Absolutely love this laptop! Fast, quiet, and the battery lasts forever.",
        date: "2025-01-08",
        verified: true
      },
      {
        id: "r2-2",
        userName: "Emma R.",
        rating: 5,
        comment: "Best laptop I've ever owned. Worth every penny for creative work.",
        date: "2025-01-02",
        verified: true
      },
      {
        id: "r2-3",
        userName: "Chris P.",
        rating: 4,
        comment: "Great performance but wish it had more storage for the price.",
        date: "2024-12-20",
        verified: true
      }
    ]
  },
  {
    id: "3",
    name: "HP Pavilion 15",
    brand: "HP",
    price: 549,
    image: "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=500&q=80",
    images: [
      "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=500&q=80",
      "https://images.unsplash.com/photo-1587614382346-4ec70e388b28?w=500&q=80",
      "https://images.unsplash.com/photo-1484788984921-03950022c9ef?w=500&q=80"
    ],
    specs: {
      processor: "AMD Ryzen 5",
      ram: "8GB DDR4",
      storage: "512GB SSD",
      display: "15.6\" FHD",
      graphics: "AMD Radeon",
      weight: "3.8 lbs",
      battery: "Up to 8 hours",
      ports: "1x USB-C, 2x USB-A, HDMI, SD Card Reader"
    },
    seller: "BestBuy",
    discount: 20,
    rating: 4.2,
    reviewCount: 89,
    stock: 22,
    category: "Laptop",
    shippingDays: 3,
    description: "The HP Pavilion 15 offers excellent value with AMD Ryzen performance, a spacious display, and plenty of storage for everyday computing needs.",
    features: [
      "AMD Ryzen 5 processor for smooth multitasking",
      "Large 15.6-inch Full HD display",
      "512GB SSD for fast boot and loading times",
      "HP Fast Charge technology",
      "Dual speakers with Audio by B&O"
    ],
    reviews: [
      {
        id: "r3-1",
        userName: "David K.",
        rating: 4,
        comment: "Great budget laptop. Good performance for the price.",
        date: "2025-01-01",
        verified: true
      },
      {
        id: "r3-2",
        userName: "Lisa W.",
        rating: 4,
        comment: "Solid laptop for students. Screen is nice and bright.",
        date: "2024-12-18",
        verified: false
      }
    ]
  },
  {
    id: "4",
    name: "Dell XPS 13",
    brand: "Dell",
    price: 899,
    image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500&q=80",
    images: [
      "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500&q=80",
      "https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?w=500&q=80",
      "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=500&q=80"
    ],
    specs: {
      processor: "Intel i7-1255U",
      ram: "16GB LPDDR5",
      storage: "512GB SSD",
      display: "13.4\" FHD+",
      graphics: "Intel Iris Xe",
      weight: "2.6 lbs",
      battery: "Up to 12 hours",
      ports: "2x Thunderbolt 4, MicroSD Card Reader"
    },
    seller: "Dell Direct",
    discount: 12,
    rating: 4.7,
    reviewCount: 215,
    stock: 12,
    category: "Laptop",
    bestSeller: true,
    shippingDays: 2,
    description: "The Dell XPS 13 is a premium ultrabook with a stunning InfinityEdge display, powerful performance, and elegant design. Perfect for professionals on the go.",
    features: [
      "InfinityEdge display with minimal bezels",
      "12th Gen Intel Core i7 processor",
      "Premium aluminum and carbon fiber build",
      "Thunderbolt 4 for fast data transfer",
      "Killer Wi-Fi 6E for reliable connectivity"
    ],
    reviews: [
      {
        id: "r4-1",
        userName: "Robert H.",
        rating: 5,
        comment: "Premium build quality and excellent display. Worth the investment.",
        date: "2025-01-06",
        verified: true
      },
      {
        id: "r4-2",
        userName: "Michelle S.",
        rating: 4,
        comment: "Love the compact design. Battery life could be better though.",
        date: "2024-12-22",
        verified: true
      }
    ]
  },
  {
    id: "5",
    name: "ASUS VivoBook",
    brand: "ASUS",
    price: 479,
    image: "https://images.unsplash.com/photo-1587614382346-4ec70e388b28?w=500&q=80",
    images: [
      "https://images.unsplash.com/photo-1587614382346-4ec70e388b28?w=500&q=80",
      "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=500&q=80",
      "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500&q=80"
    ],
    specs: {
      processor: "Intel i3-1215U",
      ram: "8GB DDR4",
      storage: "256GB SSD",
      display: "15.6\" FHD",
      graphics: "Intel UHD",
      weight: "3.5 lbs",
      battery: "Up to 7 hours",
      ports: "1x USB-C, 2x USB-A, HDMI, Audio Jack"
    },
    seller: "Amazon",
    discount: 25,
    rating: 4.0,
    reviewCount: 156,
    stock: 30,
    category: "Laptop",
    shippingDays: 2,
    description: "The ASUS VivoBook offers great value for everyday computing with a sleek design and reliable performance for basic tasks.",
    features: [
      "Affordable entry-level laptop",
      "Full HD display for clear visuals",
      "Lightweight and portable design",
      "ASUS SonicMaster audio technology",
      "Ergonomic chiclet keyboard"
    ],
    reviews: [
      {
        id: "r5-1",
        userName: "Tom B.",
        rating: 4,
        comment: "Good value laptop for basic use. Perfect for students.",
        date: "2024-12-30",
        verified: true
      },
      {
        id: "r5-2",
        userName: "Nancy G.",
        rating: 4,
        comment: "Works well for browsing and office work. Not for gaming though.",
        date: "2024-12-10",
        verified: false
      }
    ]
  },
  {
    id: "6",
    name: "Acer Aspire 5",
    brand: "Acer",
    price: 599,
    image: "https://images.unsplash.com/photo-1484788984921-03950022c9ef?w=500&q=80",
    images: [
      "https://images.unsplash.com/photo-1484788984921-03950022c9ef?w=500&q=80",
      "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&q=80",
      "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=500&q=80"
    ],
    specs: {
      processor: "Intel i5-1235U",
      ram: "12GB DDR4",
      storage: "512GB SSD",
      display: "15.6\" FHD",
      graphics: "Intel Iris Xe",
      weight: "3.9 lbs",
      battery: "Up to 9 hours",
      ports: "1x USB-C, 2x USB-A, HDMI, Ethernet, Audio Jack"
    },
    seller: "Walmart",
    discount: 18,
    rating: 4.3,
    reviewCount: 97,
    stock: 18,
    category: "Laptop",
    shippingDays: 3,
    description: "The Acer Aspire 5 delivers solid performance and versatility for work and entertainment with a large display and ample connectivity options.",
    features: [
      "Intel Core i5 processor for multitasking",
      "12GB RAM for smooth performance",
      "Large 15.6-inch Full HD display",
      "Plenty of ports including Ethernet",
      "Acer BlueLightShield for eye protection"
    ],
    reviews: [
      {
        id: "r6-1",
        userName: "Kevin P.",
        rating: 4,
        comment: "Good all-around laptop. Happy with the performance and price.",
        date: "2024-12-25",
        verified: true
      },
      {
        id: "r6-2",
        userName: "Amanda J.",
        rating: 5,
        comment: "Perfect for working from home. Love the screen size!",
        date: "2024-12-12",
        verified: true
      }
    ]
  }
];
