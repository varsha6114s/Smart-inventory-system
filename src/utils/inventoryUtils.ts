import { Product, Inventory, Order, OrderItem, Alert, StockStatus, DashboardMetrics } from '../types';

export const calculateStockStatus = (inventory: Inventory): StockStatus => {
  if (inventory.quantityAvailable === 0) {
    return 'out_of_stock';
  } else if (inventory.quantityAvailable <= inventory.reorderLevel) {
    return 'low_stock';
  } else {
    return 'well_stocked';
  }
};

export const getStockStatusColor = (status: StockStatus): string => {
  switch (status) {
    case 'out_of_stock':
      return 'bg-red-100 text-red-800 border-red-200';
    case 'low_stock':
      return 'bg-orange-100 text-orange-800 border-orange-200';
    case 'well_stocked':
      return 'bg-green-100 text-green-800 border-green-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

export const getStockStatusText = (status: StockStatus): string => {
  switch (status) {
    case 'out_of_stock':
      return 'Out of Stock';
    case 'low_stock':
      return 'Low Stock';
    case 'well_stocked':
      return 'Well Stocked';
    default:
      return 'Unknown';
  }
};

export const calculateDashboardMetrics = (
  products: Product[],
  inventory: Inventory[],
  orders: Order[]
): DashboardMetrics => {
  const activeProducts = products.filter(p => p.isActive);
  const totalProducts = activeProducts.length;
  
  const lowStockItems = inventory.filter(inv => 
    inv.quantityAvailable <= inv.reorderLevel && inv.quantityAvailable > 0
  ).length;
  
  const outOfStockItems = inventory.filter(inv => 
    inv.quantityAvailable === 0
  ).length;
  
  const wellStockedItems = inventory.filter(inv => 
    inv.quantityAvailable > inv.reorderLevel
  ).length;
  
  const totalOrders = orders.length;
  const pendingOrders = orders.filter(o => o.status === 'pending').length;
  
  const totalRevenue = orders
    .filter(o => o.status === 'delivered')
    .reduce((sum, order) => sum + order.totalAmount, 0);
  
  return {
    totalProducts,
    lowStockItems,
    outOfStockItems,
    wellStockedItems,
    totalOrders,
    pendingOrders,
    totalRevenue
  };
};

export const checkStockAvailability = (
  productId: number,
  requestedQuantity: number,
  inventory: Inventory[]
): { available: boolean; currentStock: number; message: string } => {
  const inventoryItem = inventory.find(inv => inv.productId === productId);
  
  if (!inventoryItem) {
    return {
      available: false,
      currentStock: 0,
      message: 'Product not found in inventory'
    };
  }
  
  const availableStock = inventoryItem.quantityAvailable - inventoryItem.reservedQuantity;
  
  if (availableStock < requestedQuantity) {
    return {
      available: false,
      currentStock: availableStock,
      message: `Insufficient stock. Available: ${availableStock}, Requested: ${requestedQuantity}`
    };
  }
  
  return {
    available: true,
    currentStock: availableStock,
    message: 'Stock available'
  };
};

export const reserveStock = (
  productId: number,
  quantity: number,
  inventory: Inventory[]
): Inventory[] => {
  return inventory.map(inv => {
    if (inv.productId === productId) {
      return {
        ...inv,
        quantityAvailable: inv.quantityAvailable - quantity,
        reservedQuantity: inv.reservedQuantity + quantity
      };
    }
    return inv;
  });
};

export const releaseStock = (
  productId: number,
  quantity: number,
  inventory: Inventory[]
): Inventory[] => {
  return inventory.map(inv => {
    if (inv.productId === productId) {
      return {
        ...inv,
        quantityAvailable: inv.quantityAvailable + quantity,
        reservedQuantity: Math.max(0, inv.reservedQuantity - quantity)
      };
    }
    return inv;
  });
};

export const processOrderShipment = (
  orderId: number,
  orders: Order[],
  inventory: Inventory[]
): { updatedOrders: Order[]; updatedInventory: Inventory[] } => {
  const order = orders.find(o => o.id === orderId);
  if (!order) {
    return { updatedOrders: orders, updatedInventory: inventory };
  }
  
  // Update order status
  const updatedOrders = orders.map(o => 
    o.id === orderId ? { ...o, status: 'shipped' as const } : o
  );
  
  // Release reserved stock
  let updatedInventory = inventory;
  order.items.forEach(item => {
    updatedInventory = releaseStock(item.productId, item.quantity, updatedInventory);
  });
  
  return { updatedOrders, updatedInventory };
};

export const generateLowStockAlerts = (
  inventory: Inventory[],
  products: Product[]
): Alert[] => {
  const alerts: Alert[] = [];
  const now = new Date().toISOString();
  
  inventory.forEach(inv => {
    const product = products.find(p => p.id === inv.productId);
    if (!product || !product.isActive) return;
    
    if (inv.quantityAvailable === 0) {
      alerts.push({
        id: Date.now() + Math.random(),
        type: 'out_of_stock',
        message: `${product.name} is out of stock`,
        productId: product.id,
        severity: 'critical',
        isRead: false,
        createdAt: now
      });
    } else if (inv.quantityAvailable <= inv.reorderLevel) {
      alerts.push({
        id: Date.now() + Math.random(),
        type: 'low_stock',
        message: `${product.name} is running low (${inv.quantityAvailable} units)`,
        productId: product.id,
        severity: 'medium',
        isRead: false,
        createdAt: now
      });
    }
  });
  
  return alerts;
};

export const searchProducts = (
  products: Product[],
  searchTerm: string,
  category?: string
): Product[] => {
  let filteredProducts = products.filter(p => p.isActive);
  
  if (searchTerm) {
    const term = searchTerm.toLowerCase();
    filteredProducts = filteredProducts.filter(p => 
      p.name.toLowerCase().includes(term) ||
      p.sku.toLowerCase().includes(term) ||
      p.description.toLowerCase().includes(term)
    );
  }
  
  if (category && category !== 'all') {
    filteredProducts = filteredProducts.filter(p => p.category === category);
  }
  
  return filteredProducts;
};

export const sortProducts = (
  products: Product[],
  sortBy: 'name' | 'price' | 'category' | 'createdAt',
  direction: 'asc' | 'desc' = 'asc'
): Product[] => {
  return [...products].sort((a, b) => {
    let aValue: any = a[sortBy];
    let bValue: any = b[sortBy];
    
    if (sortBy === 'createdAt') {
      aValue = new Date(aValue).getTime();
      bValue = new Date(bValue).getTime();
    }
    
    if (direction === 'asc') {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });
};

export const calculateOrderTotal = (items: OrderItem[]): number => {
  return items.reduce((total, item) => total + item.subtotal, 0);
};

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount);
};

export const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const getOrderStatusColor = (status: string): string => {
  switch (status) {
    case 'pending':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'processing':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'shipped':
      return 'bg-purple-100 text-purple-800 border-purple-200';
    case 'delivered':
      return 'bg-green-100 text-green-800 border-green-200';
    case 'cancelled':
      return 'bg-red-100 text-red-800 border-red-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

export const validateProductForm = (formData: any): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  if (!formData.name || formData.name.trim().length < 3) {
    errors.push('Product name must be at least 3 characters long');
  }
  
  if (!formData.sku || formData.sku.trim().length === 0) {
    errors.push('SKU is required');
  }
  
  if (!formData.price || formData.price <= 0) {
    errors.push('Price must be a positive number');
  }
  
  if (!formData.category || formData.category.trim().length === 0) {
    errors.push('Category is required');
  }
  
  if (!formData.reorderLevel || formData.reorderLevel < 0) {
    errors.push('Reorder level must be 0 or greater');
  }
  
  if (!formData.initialStock || formData.initialStock < 0) {
    errors.push('Initial stock must be 0 or greater');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

export const validateOrderForm = (formData: any, inventory: Inventory[]): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  if (!formData.customerId) {
    errors.push('Customer selection is required');
  }
  
  if (!formData.items || formData.items.length === 0) {
    errors.push('At least one item is required');
  }
  
  if (!formData.shippingAddress || formData.shippingAddress.trim().length === 0) {
    errors.push('Shipping address is required');
  }
  
  // Check stock availability for each item
  if (formData.items) {
    formData.items.forEach((item: any, index: number) => {
      if (!item.productId || !item.quantity) {
        errors.push(`Item ${index + 1}: Product and quantity are required`);
        return;
      }
      
      const stockCheck = checkStockAvailability(item.productId, item.quantity, inventory);
      if (!stockCheck.available) {
        errors.push(`Item ${index + 1}: ${stockCheck.message}`);
      }
    });
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};
