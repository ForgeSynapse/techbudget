export interface Computer {
  id: string;
  name: string;
  brand: string;
  price: number;
  image: string;
  specs: {
    processor: string;
    ram: string;
    storage: string;
    display: string;
    graphics: string;
  };
  seller: string;
  discount?: number;
}
