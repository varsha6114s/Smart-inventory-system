import React, { useState, useMemo, useCallback } from 'react';
import { Product, Inventory, Order, OrderItem, Alert, ProductFormData, OrderFormData, InventoryUpdate, DashboardMetrics } from '../types';
import { products as initialProducts, inventory as initialInventory, orders as initialOrders, alerts as initialAlerts, customers } from '../data/mockData';
import { calculateDashboardMetrics, generateLowStockAlerts, formatCurrency } from '../utils/inventoryUtils';
import { ProductManagement } from '../components/ProductManagement';
import { InventoryDashboard } from '../components/InventoryDashboard';
import { OrderManagement } from '../components/OrderManagement';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Alert as AlertComponent, AlertDescription } from '../components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Toaster } from '../components/ui/sonner';
import { 
  Package, 
  ShoppingCart, 
  AlertTriangle, 
  TrendingUp, 
  TrendingDown, 
  CheckCircle,
  Bell,
  X
} from 'lucide-react';

export default function Index() {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [inventory, setInventory] = useState<Inventory[]>(initialInventory);
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [alerts, setAlerts] = useState<Alert[]>(initialAlerts);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [unreadAlerts, setUnreadAlerts] = useState<number>(alerts.filter(a => !a.isRead).length);

  const dashboardMetrics: DashboardMetrics = useMemo(() => {
    return calculateDashboardMetrics(products, inventory, orders);
  }, [products, inventory, orders]);

  const handleAddProduct = useCallback((productData: ProductFormData) => {
    const newProduct: Product = {
      id: Date.now(),
      name: productData.name,
      description: productData.description,
      category: productData.category,
      price: productData.price,
      sku: productData.sku,
      supplierId: productData.supplierId,
      isActive: true,
      createdAt: new Date().toISOString()
    };

    const newInventory: Inventory = {
      id: Date.now(),
      productId: newProduct.id,
      quantityAvailable: productData.initialStock,
      reservedQuantity: 0,
      reorderLevel: productData.reorderLevel,
      lastRestocked: new Date().toISOString(),
      location: productData.location
    };

    setProducts(prev => [...prev, newProduct]);
    setInventory(prev => [...prev, newInventory]);

    // Generate alerts if needed
    const newAlerts = generateLowStockAlerts([...inventory, newInventory], [...products, newProduct]);
    if (newAlerts.length > 0) {
      setAlerts(prev => [...prev, ...newAlerts]);
      setUnreadAlerts(prev => prev + newAlerts.length);
    }
  }, [inventory, products]);

  const handleUpdateProduct = useCallback((id: number, updates: Partial<Product>) => {
    setProducts(prev => prev.map(product => 
      product.id === id ? { ...product, ...updates } : product
    ));
  }, []);

  const handleDeleteProduct = useCallback((id: number) => {
    setProducts(prev => prev.map(product => 
      product.id === id ? { ...product, isActive: false } : product
    ));
  }, []);

  const handleUpdateInventory = useCallback((update: InventoryUpdate) => {
    setInventory(prev => prev.map(inv => {
      if (inv.productId === update.productId && inv.location === update.location) {
        return {
          ...inv,
          quantityAvailable: inv.quantityAvailable + update.quantity,
          lastRestocked: new Date().toISOString()
        };
      }
      return inv;
    }));

    // Generate alerts after inventory update
    const newAlerts = generateLowStockAlerts(inventory, products);
    if (newAlerts.length > 0) {
      setAlerts(prev => [...prev, ...newAlerts]);
      setUnreadAlerts(prev => prev + newAlerts.length);
    }
  }, [inventory, products]);

  const handleBulkRestock = useCallback((updates: InventoryUpdate[]) => {
    setInventory(prev => prev.map(inv => {
      const update = updates.find(u => u.productId === inv.productId && u.location === inv.location);
      if (update) {
        return {
          ...inv,
          quantityAvailable: inv.quantityAvailable + update.quantity,
          lastRestocked: new Date().toISOString()
        };
      }
      return inv;
    }));

    // Generate alerts after bulk restock
    const newAlerts = generateLowStockAlerts(inventory, products);
    if (newAlerts.length > 0) {
      setAlerts(prev => [...prev, ...newAlerts]);
      setUnreadAlerts(prev => prev + newAlerts.length);
    }
  }, [inventory, products]);

  const handleCreateOrder = useCallback((orderData: OrderFormData) => {
    const customer = customers.find(c => c.id === orderData.customerId);
    if (!customer) return;

    const orderItems: OrderItem[] = orderData.items.map((item, index) => ({
      id: Date.now() + index,
      productId: item.productId,
      quantity: item.quantity,
      unitPrice: products.find(p => p.id === item.productId)?.price || 0,
      subtotal: (products.find(p => p.id === item.productId)?.price || 0) * item.quantity
    }));

    const totalAmount = orderItems.reduce((sum, item) => sum + item.subtotal, 0);

    const newOrder: Order = {
      id: Date.now(),
      customerId: orderData.customerId,
      status: 'pending',
      totalAmount,
      createdAt: new Date().toISOString(),
      shippingAddress: orderData.shippingAddress,
      items: orderItems
    };

    // Reserve stock for the order
    setInventory(prev => prev.map(inv => {
      const orderItem = orderItems.find(item => item.productId === inv.productId);
      if (orderItem) {
        return {
          ...inv,
          quantityAvailable: inv.quantityAvailable - orderItem.quantity,
          reservedQuantity: inv.reservedQuantity + orderItem.quantity
        };
      }
      return inv;
    }));

    setOrders(prev => [newOrder, ...prev]);
  }, [products]);

  const handleUpdateOrderStatus = useCallback((orderId: number, status: string) => {
    setOrders(prev => prev.map(order => 
      order.id === orderId ? { ...order, status: status as any } : order
    ));

    // If order is shipped, release reserved stock
    if (status === 'shipped') {
      const order = orders.find(o => o.id === orderId);
      if (order) {
        setInventory(prev => prev.map(inv => {
          const orderItem = order.items.find(item => item.productId === inv.productId);
          if (orderItem) {
            return {
              ...inv,
              reservedQuantity: Math.max(0, inv.reservedQuantity - orderItem.quantity)
            };
          }
          return inv;
        }));
      }
    }
  }, [orders]);

  const handleCancelOrder = useCallback((orderId: number) => {
    const order = orders.find(o => o.id === orderId);
    if (order) {
      // Release reserved stock back to available
      setInventory(prev => prev.map(inv => {
        const orderItem = order.items.find(item => item.productId === inv.productId);
        if (orderItem) {
          return {
            ...inv,
            quantityAvailable: inv.quantityAvailable + orderItem.quantity,
            reservedQuantity: Math.max(0, inv.reservedQuantity - orderItem.quantity)
          };
        }
        return inv;
      }));

      setOrders(prev => prev.map(o => 
        o.id === orderId ? { ...o, status: 'cancelled' as any } : o
      ));
    }
  }, [orders]);

  const handleDismissAlert = useCallback((alertId: number) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === alertId ? { ...alert, isRead: true } : alert
    ));
    setUnreadAlerts(prev => Math.max(0, prev - 1));
  }, []);

  const handleDismissAllAlerts = useCallback(() => {
    setAlerts(prev => prev.map(alert => ({ ...alert, isRead: true })));
    setUnreadAlerts(0);
  }, []);

  const unreadAlertsList = alerts.filter(alert => !alert.isRead);

    return (
    <div className="min-h-screen bg-gray-50">
      <Toaster />
      {/* Header */}
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Package className="h-8 w-8 text-blue-600 mr-3" />
              <h1 className="text-xl font-bold text-gray-900">Smart Inventory System</h1>
            </div>
            <div className="flex items-center space-x-4">
              {unreadAlerts > 0 && (
                <div className="relative">
                  <Button variant="outline" size="sm" className="relative">
                    <Bell className="h-4 w-4" />
                    {unreadAlerts > 0 && (
                      <Badge 
                        variant="destructive" 
                        className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs"
                      >
                        {unreadAlerts}
                      </Badge>
                    )}
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Alerts */}
      {unreadAlertsList.length > 0 && (
        <div className="bg-yellow-50 border-b border-yellow-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <AlertTriangle className="h-5 w-5 text-yellow-600 mr-2" />
                <span className="text-sm font-medium text-yellow-800">
                  {unreadAlertsList.length} unread alert{unreadAlertsList.length !== 1 ? 's' : ''}
                </span>
              </div>
              <Button variant="outline" size="sm" onClick={handleDismissAllAlerts}>
                Dismiss All
              </Button>
            </div>
            <div className="mt-2 space-y-2">
              {unreadAlertsList.slice(0, 3).map((alert) => (
                <AlertComponent key={alert.id} className="bg-white">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription className="flex justify-between items-center">
                    <span>{alert.message}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDismissAlert(alert.id)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </AlertDescription>
                </AlertComponent>
              ))}
              {unreadAlertsList.length > 3 && (
                <p className="text-sm text-yellow-700">
                  And {unreadAlertsList.length - 3} more alerts...
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="products">Products</TabsTrigger>
            <TabsTrigger value="inventory">Inventory</TabsTrigger>
            <TabsTrigger value="orders">Orders</TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Dashboard Overview</h2>
              <p className="text-gray-600">Monitor your inventory system performance and key metrics</p>
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Products</CardTitle>
                  <Package className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{dashboardMetrics.totalProducts}</div>
                  <p className="text-xs text-muted-foreground">
                    Active products in catalog
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Low Stock Items</CardTitle>
                  <TrendingDown className="h-4 w-4 text-orange-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-orange-600">{dashboardMetrics.lowStockItems}</div>
                  <p className="text-xs text-muted-foreground">
                    Items below reorder level
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Out of Stock</CardTitle>
                  <AlertTriangle className="h-4 w-4 text-red-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-600">{dashboardMetrics.outOfStockItems}</div>
                  <p className="text-xs text-muted-foreground">
                    Items with zero inventory
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Well Stocked</CardTitle>
                  <TrendingUp className="h-4 w-4 text-green-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">{dashboardMetrics.wellStockedItems}</div>
                  <p className="text-xs text-muted-foreground">
                    Items above reorder level
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Additional Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
                  <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{dashboardMetrics.totalOrders}</div>
                  <p className="text-xs text-muted-foreground">
                    All-time orders processed
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pending Orders</CardTitle>
                  <AlertTriangle className="h-4 w-4 text-yellow-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-yellow-600">{dashboardMetrics.pendingOrders}</div>
                  <p className="text-xs text-muted-foreground">
                    Orders awaiting processing
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                  <CheckCircle className="h-4 w-4 text-green-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">
                    {formatCurrency(dashboardMetrics.totalRevenue)}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    From delivered orders
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>
                  Common tasks and shortcuts
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Button 
                    variant="outline" 
                    className="h-20 flex flex-col items-center justify-center"
                    onClick={() => setActiveTab('products')}
                  >
                    <Package className="h-6 w-6 mb-2" />
                    Manage Products
                  </Button>
                  <Button 
                    variant="outline" 
                    className="h-20 flex flex-col items-center justify-center"
                    onClick={() => setActiveTab('inventory')}
                  >
                    <TrendingUp className="h-6 w-6 mb-2" />
                    View Inventory
                  </Button>
                  <Button 
                    variant="outline" 
                    className="h-20 flex flex-col items-center justify-center"
                    onClick={() => setActiveTab('orders')}
                  >
                    <ShoppingCart className="h-6 w-6 mb-2" />
                    Process Orders
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="products">
            <ProductManagement
              products={products}
              inventory={inventory}
              onAddProduct={handleAddProduct}
              onUpdateProduct={handleUpdateProduct}
              onDeleteProduct={handleDeleteProduct}
            />
          </TabsContent>

          <TabsContent value="inventory">
            <InventoryDashboard
              products={products}
              inventory={inventory}
              onUpdateInventory={handleUpdateInventory}
              onBulkRestock={handleBulkRestock}
            />
          </TabsContent>

          <TabsContent value="orders">
            <OrderManagement
              products={products}
              orders={orders}
              inventory={inventory}
              onCreateOrder={handleCreateOrder}
              onUpdateOrderStatus={handleUpdateOrderStatus}
              onCancelOrder={handleCancelOrder}
            />
          </TabsContent>
        </Tabs>
      </main>
      </div>
    );
}