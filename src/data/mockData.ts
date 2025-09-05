import { Product, Inventory, Order, OrderItem, Customer, Alert } from '../types';

export const customers: Customer[] = [
  {
    id: 1,
    name: 'John Smith',
    email: 'john.smith@email.com',
    phone: '+1-555-0123',
    address: '123 Main St, New York, NY 10001'
  },
  {
    id: 2,
    name: 'Sarah Johnson',
    email: 'sarah.j@email.com',
    phone: '+1-555-0124',
    address: '456 Oak Ave, Los Angeles, CA 90210'
  },
  {
    id: 3,
    name: 'Mike Wilson',
    email: 'mike.wilson@email.com',
    phone: '+1-555-0125',
    address: '789 Pine St, Chicago, IL 60601'
  },
  {
    id: 4,
    name: 'Emily Davis',
    email: 'emily.davis@email.com',
    phone: '+1-555-0126',
    address: '321 Elm St, Houston, TX 77001'
  },
  {
    id: 5,
    name: 'David Brown',
    email: 'david.brown@email.com',
    phone: '+1-555-0127',
    address: '654 Maple Dr, Phoenix, AZ 85001'
  }
];

export const products: Product[] = [
  {
    id: 1,
    name: 'Sony WH-1000XM4 Wireless Headphones',
    description: 'Industry-leading noise canceling with Dual Noise Sensor technology',
    category: 'Electronics',
    price: 349.99,
    sku: 'SONY-WH1000XM4',
    supplierId: 1,
    isActive: true,
    createdAt: '2024-01-15T10:30:00Z'
  },
  {
    id: 2,
    name: 'Logitech MX Master 3S Wireless Mouse',
    description: 'Ultra-fast scrolling, precise tracking, and comfortable ergonomic design',
    category: 'Electronics',
    price: 99.99,
    sku: 'LOG-MX3S',
    supplierId: 2,
    isActive: true,
    createdAt: '2024-01-16T14:20:00Z'
  },
  {
    id: 3,
    name: 'MacBook Pro 14-inch M3',
    description: 'Apple M3 chip with 8-core CPU and 10-core GPU, 16GB RAM, 512GB SSD',
    category: 'Electronics',
    price: 1999.99,
    sku: 'APPLE-MBP14-M3',
    supplierId: 3,
    isActive: true,
    createdAt: '2024-01-17T09:15:00Z'
  },
  {
    id: 4,
    name: 'iPhone 15 Pro 128GB',
    description: 'Titanium design, A17 Pro chip, Pro camera system with 48MP main camera',
    category: 'Electronics',
    price: 999.99,
    sku: 'APPLE-IP15P-128',
    supplierId: 3,
    isActive: true,
    createdAt: '2024-01-18T11:45:00Z'
  },
  {
    id: 5,
    name: 'Herman Miller Aeron Chair',
    description: 'Ergonomic office chair with PostureFit SL support and breathable mesh',
    category: 'Furniture',
    price: 1295.00,
    sku: 'HM-AERON-B',
    supplierId: 4,
    isActive: true,
    createdAt: '2024-01-19T16:30:00Z'
  },
  {
    id: 6,
    name: 'IKEA Bekant Desk 63x31',
    description: 'Spacious desk with cable management and adjustable feet',
    category: 'Furniture',
    price: 179.99,
    sku: 'IKEA-BEKANT-63',
    supplierId: 5,
    isActive: true,
    createdAt: '2024-01-20T13:20:00Z'
  },
  {
    id: 7,
    name: 'Billy Bookcase White 31x11x79',
    description: 'Adjustable shelves, perfect for books, decorative items, and storage',
    category: 'Furniture',
    price: 89.99,
    sku: 'IKEA-BILLY-WHITE',
    supplierId: 5,
    isActive: true,
    createdAt: '2024-01-21T08:45:00Z'
  },
  {
    id: 8,
    name: 'Nike Air Max 270 Men\'s Sneakers',
    description: 'Comfortable running shoes with Max Air unit and breathable mesh upper',
    category: 'Clothing',
    price: 150.00,
    sku: 'NIKE-AM270-M10',
    supplierId: 6,
    isActive: true,
    createdAt: '2024-01-22T12:10:00Z'
  },
  {
    id: 9,
    name: 'Levi\'s 501 Original Fit Jeans',
    description: 'Classic straight-leg jeans in 100% cotton denim',
    category: 'Clothing',
    price: 89.50,
    sku: 'LEVIS-501-32W32L',
    supplierId: 7,
    isActive: true,
    createdAt: '2024-01-23T15:25:00Z'
  },
  {
    id: 10,
    name: 'Uniqlo U Crew Neck T-Shirt',
    description: 'Soft cotton jersey t-shirt with relaxed fit and modern design',
    category: 'Clothing',
    price: 19.90,
    sku: 'UNIQLO-U-CREW-M',
    supplierId: 8,
    isActive: true,
    createdAt: '2024-01-24T10:40:00Z'
  },
  {
    id: 11,
    name: 'Samsung 27" 4K Monitor',
    description: '27-inch 4K UHD monitor with HDR10 and USB-C connectivity',
    category: 'Electronics',
    price: 399.99,
    sku: 'SAMSUNG-27UHD',
    supplierId: 9,
    isActive: true,
    createdAt: '2024-01-25T14:15:00Z'
  },
  {
    id: 12,
    name: 'Dell XPS 13 Laptop',
    description: '13.4-inch laptop with Intel i7, 16GB RAM, 512GB SSD, InfinityEdge display',
    category: 'Electronics',
    price: 1299.99,
    sku: 'DELL-XPS13-I7',
    supplierId: 10,
    isActive: true,
    createdAt: '2024-01-26T11:30:00Z'
  }
];

export const inventory: Inventory[] = [
  {
    id: 1,
    productId: 1,
    quantityAvailable: 45,
    reservedQuantity: 5,
    reorderLevel: 10,
    lastRestocked: '2024-01-20T09:00:00Z',
    location: 'Warehouse-A'
  },
  {
    id: 2,
    productId: 2,
    quantityAvailable: 8,
    reservedQuantity: 2,
    reorderLevel: 15,
    lastRestocked: '2024-01-18T14:30:00Z',
    location: 'Warehouse-A'
  },
  {
    id: 3,
    productId: 3,
    quantityAvailable: 0,
    reservedQuantity: 0,
    reorderLevel: 5,
    lastRestocked: '2024-01-15T10:00:00Z',
    location: 'Warehouse-B'
  },
  {
    id: 4,
    productId: 4,
    quantityAvailable: 25,
    reservedQuantity: 3,
    reorderLevel: 8,
    lastRestocked: '2024-01-22T16:45:00Z',
    location: 'Warehouse-A'
  },
  {
    id: 5,
    productId: 5,
    quantityAvailable: 3,
    reservedQuantity: 1,
    reorderLevel: 5,
    lastRestocked: '2024-01-19T11:20:00Z',
    location: 'Warehouse-C'
  },
  {
    id: 6,
    productId: 6,
    quantityAvailable: 67,
    reservedQuantity: 8,
    reorderLevel: 20,
    lastRestocked: '2024-01-21T13:15:00Z',
    location: 'Warehouse-B'
  },
  {
    id: 7,
    productId: 7,
    quantityAvailable: 12,
    reservedQuantity: 2,
    reorderLevel: 15,
    lastRestocked: '2024-01-20T08:30:00Z',
    location: 'Warehouse-A'
  },
  {
    id: 8,
    productId: 8,
    quantityAvailable: 0,
    reservedQuantity: 0,
    reorderLevel: 12,
    lastRestocked: '2024-01-16T15:00:00Z',
    location: 'Warehouse-C'
  },
  {
    id: 9,
    productId: 9,
    quantityAvailable: 23,
    reservedQuantity: 4,
    reorderLevel: 10,
    lastRestocked: '2024-01-23T12:00:00Z',
    location: 'Warehouse-B'
  },
  {
    id: 10,
    productId: 10,
    quantityAvailable: 156,
    reservedQuantity: 12,
    reorderLevel: 50,
    lastRestocked: '2024-01-24T09:45:00Z',
    location: 'Warehouse-A'
  },
  {
    id: 11,
    productId: 11,
    quantityAvailable: 18,
    reservedQuantity: 2,
    reorderLevel: 8,
    lastRestocked: '2024-01-25T14:30:00Z',
    location: 'Warehouse-B'
  },
  {
    id: 12,
    productId: 12,
    quantityAvailable: 7,
    reservedQuantity: 1,
    reorderLevel: 6,
    lastRestocked: '2024-01-26T10:15:00Z',
    location: 'Warehouse-C'
  }
];

export const orderItems: OrderItem[] = [
  {
    id: 1,
    productId: 1,
    quantity: 2,
    unitPrice: 349.99,
    subtotal: 699.98
  },
  {
    id: 2,
    productId: 2,
    quantity: 1,
    unitPrice: 99.99,
    subtotal: 99.99
  },
  {
    id: 3,
    productId: 6,
    quantity: 1,
    unitPrice: 179.99,
    subtotal: 179.99
  },
  {
    id: 4,
    productId: 10,
    quantity: 3,
    unitPrice: 19.90,
    subtotal: 59.70
  },
  {
    id: 5,
    productId: 4,
    quantity: 1,
    unitPrice: 999.99,
    subtotal: 999.99
  },
  {
    id: 6,
    productId: 9,
    quantity: 2,
    unitPrice: 89.50,
    subtotal: 179.00
  }
];

export const orders: Order[] = [
  {
    id: 1,
    customerId: 1,
    status: 'delivered',
    totalAmount: 979.97,
    createdAt: '2024-01-15T14:30:00Z',
    shippingAddress: '123 Main St, New York, NY 10001',
    items: [orderItems[0], orderItems[1], orderItems[2]]
  },
  {
    id: 2,
    customerId: 2,
    status: 'shipped',
    totalAmount: 1059.69,
    createdAt: '2024-01-18T16:45:00Z',
    shippingAddress: '456 Oak Ave, Los Angeles, CA 90210',
    items: [orderItems[3], orderItems[4]]
  },
  {
    id: 3,
    customerId: 3,
    status: 'processing',
    totalAmount: 179.00,
    createdAt: '2024-01-20T11:20:00Z',
    shippingAddress: '789 Pine St, Chicago, IL 60601',
    items: [orderItems[5]]
  },
  {
    id: 4,
    customerId: 4,
    status: 'pending',
    totalAmount: 1295.00,
    createdAt: '2024-01-22T09:15:00Z',
    shippingAddress: '321 Elm St, Houston, TX 77001',
    items: []
  },
  {
    id: 5,
    customerId: 5,
    status: 'cancelled',
    totalAmount: 399.99,
    createdAt: '2024-01-23T13:40:00Z',
    shippingAddress: '654 Maple Dr, Phoenix, AZ 85001',
    items: []
  }
];

export const alerts: Alert[] = [
  {
    id: 1,
    type: 'out_of_stock',
    message: 'MacBook Pro 14-inch M3 is out of stock',
    productId: 3,
    severity: 'critical',
    isRead: false,
    createdAt: '2024-01-20T10:30:00Z'
  },
  {
    id: 2,
    type: 'out_of_stock',
    message: 'Nike Air Max 270 Men\'s Sneakers are out of stock',
    productId: 8,
    severity: 'high',
    isRead: false,
    createdAt: '2024-01-19T15:45:00Z'
  },
  {
    id: 3,
    type: 'low_stock',
    message: 'Logitech MX Master 3S Wireless Mouse is running low (8 units)',
    productId: 2,
    severity: 'medium',
    isRead: false,
    createdAt: '2024-01-21T08:20:00Z'
  },
  {
    id: 4,
    type: 'low_stock',
    message: 'Herman Miller Aeron Chair is running low (3 units)',
    productId: 5,
    severity: 'medium',
    isRead: true,
    createdAt: '2024-01-20T12:15:00Z'
  },
  {
    id: 5,
    type: 'reorder_needed',
    message: 'Dell XPS 13 Laptop needs reordering (7 units remaining)',
    productId: 12,
    severity: 'low',
    isRead: true,
    createdAt: '2024-01-24T14:00:00Z'
  }
];

export const categories = [
  'Electronics',
  'Furniture',
  'Clothing',
  'Accessories',
  'Home & Garden',
  'Sports & Outdoors',
  'Books',
  'Toys & Games'
];

export const locations = [
  'Warehouse-A',
  'Warehouse-B',
  'Warehouse-C',
  'Store-Front',
  'Distribution-Center'
];
