export type Role = 'admin' | 'customer';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  originalPrice: number;
  dynamicPrice: number;
  stockQuantity: number;
  imageUrl: string;
  demandScore: number; // 0 to 100
  visitorTraffic: number; // active page views/impressions
  purchaseFrequency: number; // number of times purchased
  competitorPrice: number;
  lastPriceUpdate: string;
}

export interface CartItem {
  productId: string;
  product: Product;
  quantity: number;
}

export interface Order {
  id: string;
  userId: string;
  items: {
    productId: string;
    name: string;
    price: number;
    quantity: number;
  }[];
  totalAmount: number;
  createdAt: string;
  status: 'Pending' | 'Paid' | 'Shipped' | 'Completed';
  invoiceNumber: string;
}

export interface PricingLog {
  id: string;
  productId: string;
  productName: string;
  oldPrice: number;
  newPrice: number;
  changePercent: number;
  reason: string;
  timestamp: string;
  factors: {
    demandScore: number;
    stock: number;
    competitorPrice: number;
    visitorTraffic: number;
  };
}

export interface CompetitorPrice {
  id: string;
  productId: string;
  competitorName: string;
  price: number;
  lastChecked: string;
}

export interface DemandForecast {
  productId: string;
  productName: string;
  predictedDemand: number; // predicted score (higher = hot)
  recommendedPrice: number;
  priceTrend: 'UP' | 'DOWN' | 'STABLE';
  confidence: number; // percentage
  explanation: string;
}

export interface DashboardStats {
  totalRevenue: number;
  totalSalesCount: number;
  dynamicUplift: number; // Additional revenue made from dynamic markup minus markdown
  totalOrders: number;
  inventoryRiskCount: number; // products with < 5 stock
  categoryDistribution: { category: string; count: number }[];
  priceAdjustmentsCount: number;
  salesByDay: { day: string; revenue: number; orders: number }[];
  topProducts: { id: string; name: string; sales: number; revenue: number }[];
}
