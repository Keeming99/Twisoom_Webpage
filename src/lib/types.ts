export type Availability = 'available' | 'sold_out';

export interface Bouquet {
  id: string;
  name: string;
  price: number;
  categories: string[];
  description: string;
  image_url: string | null;
  image_path: string | null;
  availability: Availability;
  featured: boolean;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  sort_order: number;
}
