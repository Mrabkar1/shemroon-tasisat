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
  equipmentType?: string;
  equipmentModel?: string;
  serviceType: "installation" | "repair" | "maintenance" | "consultation" | "piping" | string;
  serviceTypeLabel: string;
  maintenancePlan?: "one_time" | "seasonal" | "annual_vip";
  urgencyLevel?: "normal" | "urgent" | "emergency";
  preferredDate: string;
  preferredTime: string;
  address: string;
  description: string;
  trackingCode: string;
  status: "pending" | "scheduled" | "in_progress" | "completed" | "cancelled";
  assignedTechnician?: string;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

export type ServiceBooking = ServiceRequest;
export type MaintenanceBooking = ServiceRequest;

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
  status: "pending_review" | "in_production" | "processing" | "shipped" | "delivered";
  createdAt: string;
  shippingTrackingCode?: string;
  shippingMethod?: string;
  estimatedDelivery?: string;
  deliveredAt?: string;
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

export interface MaintenanceReminder {
  id: string;
  customerName: string;
  phoneNumber: string;
  equipmentName: string;
  serviceType: string;
  frequencyMonths: number;
  lastServiceDate: string;
  nextDueDate: string;
  daysRemaining: number;
  status: "active" | "due_soon" | "overdue" | "serviced" | "dismissed";
  smsNotificationEnabled: boolean;
  smsStatus?: "scheduled" | "sent" | "delivered" | "failed";
  smsSentAt?: string | null;
  smsMessage?: string;
  smsSenderLine?: string;
  notes?: string;
  createdAt?: string;
}

