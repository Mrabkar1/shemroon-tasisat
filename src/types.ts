export interface User {
  uid: string;
  username?: string;
  email: string;
  displayName: string;
  phoneNumber?: string;
  role?: "engineer" | "client" | "supervisor" | "admin" | "seo_admin" | "customer";
}

export interface ProductSpecification {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  name: string;
  persianName: string;
  category: "cooling" | "heating" | "ventilation" | "control" | "automation" | "water" | "zent";
  categoryLabel: string;
  description: string;
  detailedDescription: string;
  price: number; // in Tomans
  priceFormatted: string;
  brand: string;
  rating: number;
  specs: ProductSpecification[];
  features: string[];
  image: string; // URL or placeholder SVG representation
  imageUrl?: string;
  capacity: string;
  inStock?: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface ServiceRequest {
  id: string;
  fullName: string;
  phoneNumber: string;
  city: string;
  serviceType: "installation" | "repair" | "maintenance" | "consultation" | "piping" | string;
  serviceTypeLabel: string;
  preferredDate: string;
  preferredTime: string;
  address: string;
  description: string;
  trackingCode: string;
  status: "pending" | "scheduled" | "completed";
  assignedTechnician?: string;
  notes?: string;
  createdAt: string;
}

export type ServiceBooking = ServiceRequest;

export interface OrderItem {
  productId: string;
  persianName: string;
  capacity: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  buyerName: string;
  nationalId: string;
  phone: string;
  address: string;
  items: OrderItem[];
  totalAmount: number;
  status: "pending_review" | "in_production" | "shipped" | "delivered";
  createdAt: string;
}

export interface RagDocument {
  id: string;
  title: string;
  content: string;
}

export interface RecommendedEquipment {
  type: string;
  capacity: string;
  reason: string;
}

export interface HvacCalculationResult {
  success: boolean;
  coolingLoadBtu: number;
  coolingLoadTon: number;
  heatingLoadKcal: number;
  recommendedEquipment: RecommendedEquipment[];
  engineeringAnalysis: string;
  energySavingTips: string[];
}
