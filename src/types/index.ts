export interface Product {
  id: number;
  name: string;
  description: string;
  category: string;
  price: number;
  sku: string;
  supplierId: number;
  isActive: boolean;
  createdAt: string;
}

export interface Inventory {
  id: number;
  productId: number;
  quantityAvailable: number;
  reservedQuantity: number;
  reorderLevel: number;
  lastRestocked: string;
  location: string;
}

export interface Order {
  id: number;
  customerId: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  totalAmount: number;
  createdAt: string;
  shippingAddress: string;
  items: OrderItem[];
}

export interface OrderItem {
  id: number;
  productId: number;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
}

export interface Alert {
  id: number;
  type: 'low_stock' | 'out_of_stock' | 'high_demand' | 'reorder_needed';
  message: string;
  productId?: number;
  severity: 'low' | 'medium' | 'high' | 'critical';
  isRead: boolean;
  createdAt: string;
}

export interface DashboardMetrics {
  totalProducts: number;
  lowStockItems: number;
  outOfStockItems: number;
  wellStockedItems: number;
  totalOrders: number;
  pendingOrders: number;
  totalRevenue: number;
}

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
export type StockStatus = 'out_of_stock' | 'low_stock' | 'well_stocked';
export type AlertType = 'low_stock' | 'out_of_stock' | 'high_demand' | 'reorder_needed';
export type AlertSeverity = 'low' | 'medium' | 'high' | 'critical';

export interface ProductFormData {
  name: string;
  description: string;
  category: string;
  price: number;
  sku: string;
  supplierId: number;
  reorderLevel: number;
  initialStock: number;
  location: string;
}

export interface OrderFormData {
  customerId: number;
  items: Array<{
    productId: number;
    quantity: number;
  }>;
  shippingAddress: string;
  billingAddress?: string;
  notes?: string;
}

export interface InventoryUpdate {
  productId: number;
  quantity: number;
  location: string;
  notes?: string;
}
