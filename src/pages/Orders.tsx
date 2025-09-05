import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Plus, Search, ShoppingCart, Eye, Package, AlertTriangle } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { useAuth } from '@/components/AuthProvider';

interface Order {
  order_id: number;
  customer_id: number;
  order_status: string;
  total_amount: number;
  tax_amount: number;
  shipping_cost: number;
  created_at: string;
  updated_at: string;
  shipping_address: string;
  billing_address: string;
  order_notes: string;
  tracking_number: string;
  items: OrderItem[];
}

interface OrderItem {
  order_item_id: number;
  product_id: number;
  quantity: number;
  unit_price: number;
  subtotal: number;
}

interface Product {
  product_id: number;
  name: string;
  sku: string;
  price: number;
  stock_level: number;
}

interface OrderForm {
  customer_id: string;
  shipping_address: string;
  billing_address: string;
  order_notes: string;
  items: Array<{
    product_id: number;
    quantity: number;
  }>;
}

export default function Orders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [orderForm, setOrderForm] = useState<OrderForm>({
    customer_id: '',
    shipping_address: '',
    billing_address: '',
    order_notes: '',
    items: [{ product_id: 0, quantity: 1 }]
  });

  const orderStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

  useEffect(() => {
    loadOrders();
    loadProducts();
  }, [currentPage, statusFilter]);

  const loadOrders = async () => {
    try {
      setIsLoading(true);
      const response = await apiClient.getOrders({
        page: currentPage,
        limit: 20,
        status: statusFilter || undefined
      });

      if (response.success) {
        setOrders(response.data.orders);
        setTotalPages(response.data.pagination.total_pages);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load orders');
    } finally {
      setIsLoading(false);
    }
  };

  const loadProducts = async () => {
    try {
      const response = await apiClient.getProducts({ limit: 100 });
      if (response.success) {
        setProducts(response.data.products);
      }
    } catch (err) {
      console.error('Failed to load products:', err);
    }
  };

  const handleCreateOrder = async () => {
    try {
      if (!orderForm.customer_id || !orderForm.shipping_address || orderForm.items.length === 0) {
        setError('Please fill in all required fields');
        return;
      }

      const validItems = orderForm.items.filter(item => item.product_id > 0 && item.quantity > 0);
      if (validItems.length === 0) {
        setError('Please add at least one valid item');
        return;
      }

      const orderData = {
        customer_id: parseInt(orderForm.customer_id),
        items: validItems,
        shipping_address: orderForm.shipping_address,
        billing_address: orderForm.billing_address || orderForm.shipping_address,
        order_notes: orderForm.order_notes
      };

      const response = await apiClient.createOrder(orderData);
      
      if (response.success) {
        setIsCreateDialogOpen(false);
        resetForm();
        loadOrders();
        setError(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create order');
    }
  };

  const resetForm = () => {
    setOrderForm({
      customer_id: '',
      shipping_address: '',
      billing_address: '',
      order_notes: '',
      items: [{ product_id: 0, quantity: 1 }]
    });
  };

  const addOrderItem = () => {
    setOrderForm({
      ...orderForm,
      items: [...orderForm.items, { product_id: 0, quantity: 1 }]
    });
  };

  const removeOrderItem = (index: number) => {
    const newItems = orderForm.items.filter((_, i) => i !== index);
    setOrderForm({ ...orderForm, items: newItems });
  };

  const updateOrderItem = (index: number, field: 'product_id' | 'quantity', value: number) => {
    const newItems = [...orderForm.items];
    newItems[index] = { ...newItems[index], [field]: value };
    setOrderForm({ ...orderForm, items: newItems });
  };

  const viewOrderDetails = async (orderId: number) => {
    try {
      const response = await apiClient.getOrder(orderId);
      if (response.success) {
        setSelectedOrder(response.data);
        setIsViewDialogOpen(true);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load order details');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'processing': return 'bg-blue-100 text-blue-800';
      case 'shipped': return 'bg-green-100 text-green-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getProductName = (productId: number) => {
    const product = products.find(p => p.product_id === productId);
    return product ? product.name : `Product ${productId}`;
  };

  const getProductPrice = (productId: number) => {
    const product = products.find(p => p.product_id === productId);
    return product ? product.price : 0;
  };

  if (error) {
    return (
      <Alert className="m-4">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Order Management</h1>
            <p className="text-gray-600">Track and manage customer orders</p>
          </div>
          
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => { resetForm(); setIsCreateDialogOpen(true); }}>
                <Plus className="h-4 w-4 mr-2" />
                Create Order
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create New Order</DialogTitle>
                <DialogDescription>
                  Create a new order for a customer.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="customer_id" className="text-right">Customer ID</Label>
                  <Input
                    id="customer_id"
                    type="number"
                    value={orderForm.customer_id}
                    onChange={(e) => setOrderForm({...orderForm, customer_id: e.target.value})}
                    className="col-span-3"
                    placeholder="Enter customer ID"
                  />
                </div>
                
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="shipping_address" className="text-right">Shipping Address</Label>
                  <Textarea
                    id="shipping_address"
                    value={orderForm.shipping_address}
                    onChange={(e) => setOrderForm({...orderForm, shipping_address: e.target.value})}
                    className="col-span-3"
                    placeholder="Enter shipping address"
                  />
                </div>

                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="order_notes" className="text-right">Notes</Label>
                  <Textarea
                    id="order_notes"
                    value={orderForm.order_notes}
                    onChange={(e) => setOrderForm({...orderForm, order_notes: e.target.value})}
                    className="col-span-3"
                    placeholder="Order notes (optional)"
                  />
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <Label>Order Items</Label>
                    <Button type="button" variant="outline" size="sm" onClick={addOrderItem}>
                      Add Item
                    </Button>
                  </div>
                  
                  {orderForm.items.map((item, index) => (
                    <div key={index} className="flex gap-2 items-center p-3 border rounded">
                      <Select 
                        value={item.product_id.toString()} 
                        onValueChange={(value) => updateOrderItem(index, 'product_id', parseInt(value))}
                      >
                        <SelectTrigger className="flex-1">
                          <SelectValue placeholder="Select product" />
                        </SelectTrigger>
                        <SelectContent>
                          {products.map((product) => (
                            <SelectItem key={product.product_id} value={product.product_id.toString()}>
                              {product.name} - ${product.price} (Stock: {product.stock_level})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      
                      <Input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => updateOrderItem(index, 'quantity', parseInt(e.target.value) || 1)}
                        className="w-20"
                        placeholder="Qty"
                      />
                      
                      <div className="w-20 text-sm text-gray-600">
                        ${(getProductPrice(item.product_id) * item.quantity).toFixed(2)}
                      </div>
                      
                      {orderForm.items.length > 1 && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => removeOrderItem(index)}
                          className="text-red-600"
                        >
                          Remove
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleCreateOrder}>Create Order</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex gap-4">
              <div className="w-48">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Statuses</SelectItem>
                    {orderStatuses.map((status) => (
                      <SelectItem key={status} value={status}>
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Orders List */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <Card key={order.order_id} className="hover:shadow-lg transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <ShoppingCart className="h-8 w-8 text-blue-600" />
                      <div>
                        <h3 className="font-semibold">Order #{order.order_id}</h3>
                        <p className="text-sm text-gray-600">Customer: {order.customer_id}</p>
                        <p className="text-sm text-gray-600">
                          {new Date(order.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <p className="font-semibold">${order.total_amount}</p>
                        <p className="text-sm text-gray-600">{order.items?.length || 0} items</p>
                      </div>
                      
                      <Badge className={getStatusColor(order.order_status)}>
                        {order.order_status}
                      </Badge>
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => viewOrderDetails(order.order_id)}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center space-x-2">
            <Button
              variant="outline"
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
            >
              Previous
            </Button>
            <span className="flex items-center px-4 py-2 text-sm text-gray-600">
              Page {currentPage} of {totalPages}
            </span>
            <Button
              variant="outline"
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
            >
              Next
            </Button>
          </div>
        )}

        {/* Order Details Dialog */}
        <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
          <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Order Details</DialogTitle>
              <DialogDescription>
                Complete order information and items.
              </DialogDescription>
            </DialogHeader>
            {selectedOrder && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="font-semibold">Order ID:</Label>
                    <p>{selectedOrder.order_id}</p>
                  </div>
                  <div>
                    <Label className="font-semibold">Status:</Label>
                    <Badge className={getStatusColor(selectedOrder.order_status)}>
                      {selectedOrder.order_status}
                    </Badge>
                  </div>
                  <div>
                    <Label className="font-semibold">Customer ID:</Label>
                    <p>{selectedOrder.customer_id}</p>
                  </div>
                  <div>
                    <Label className="font-semibold">Total Amount:</Label>
                    <p>${selectedOrder.total_amount}</p>
                  </div>
                  <div>
                    <Label className="font-semibold">Created:</Label>
                    <p>{new Date(selectedOrder.created_at).toLocaleString()}</p>
                  </div>
                  <div>
                    <Label className="font-semibold">Updated:</Label>
                    <p>{new Date(selectedOrder.updated_at).toLocaleString()}</p>
                  </div>
                </div>

                <div>
                  <Label className="font-semibold">Shipping Address:</Label>
                  <p className="text-sm text-gray-600">{selectedOrder.shipping_address}</p>
                </div>

                {selectedOrder.order_notes && (
                  <div>
                    <Label className="font-semibold">Notes:</Label>
                    <p className="text-sm text-gray-600">{selectedOrder.order_notes}</p>
                  </div>
                )}

                <div>
                  <Label className="font-semibold">Order Items:</Label>
                  <div className="space-y-2 mt-2">
                    {selectedOrder.items?.map((item) => (
                      <div key={item.order_item_id} className="flex justify-between items-center p-2 border rounded">
                        <div>
                          <p className="font-medium">{getProductName(item.product_id)}</p>
                          <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">${item.subtotal}</p>
                          <p className="text-sm text-gray-600">${item.unit_price} each</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}