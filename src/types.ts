export type LanguageCode = 'en' | 'kn' | 'hi';

export type ActiveTab = 'overview' | 'products' | 'marketing' | 'chat';

export interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  description: string;
  image_url: string;
  name_kn: string;
  description_kn: string;
  name_hi: string;
  description_hi: string;
  created_at: string;
}

export interface GeneratedMarketing {
  id: number;
  product_id: number;
  language: string;
  product_description: string;
  instagram_caption: string;
  hashtags: string;
  promotional_message: string;
  discount_suggestion: string;
  created_at: string;
  product_name?: string;
}

export interface ActivityLogItem {
  id: number;
  action: string;
  details: string;
  language: string;
  created_at: string;
}

export interface DashboardStats {
  total_products: number;
  total_categories: number;
  ai_generated_count: number;
  catalog_value: number;
}

export interface DashboardPayload {
  stats: DashboardStats;
  categories: string[];
  products: Product[];
  recent_activities: ActivityLogItem[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  isError?: boolean;
}
