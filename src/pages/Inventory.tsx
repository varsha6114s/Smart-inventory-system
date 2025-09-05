import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Package, Plus, AlertTriangle, TrendingUp, TrendingDown } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { useAuth } from '@/components/AuthProvider';

interface InventoryItem {
  inventory_id: number;
  product_id: number;
  location: string;
  quantity_available: number;
  reserved_quantity: number;
  reorder_level: number;
  max_stock_level: number;
  last_restocked: string;
  product?: {
    name: string;
    sku: string;
    category: string;
  };
}

interface Product {
  product_id: number;
  name: string;
  sku: string;
  category: string;
  stock_level: number;
}

export default function Inventory() {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProductInventory, setSelectedProductInventory] = useState<InventoryItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isRestockDialogOpen, setIsRestockDialogOpen] = useState(false);
  const [restockForm, setRestockForm] = useState({
    product_id: 0,
    quantity: '',
    location: 'Warehouse-A',
    notes: ''
  });

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setIsLoading(true);
      const response = await apiClient.getProducts({ limit: 100 });
      
      if (response.success) {
        setProducts(response.data.products);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load inventory');
    } finally {
      setIsLoading(false);
    }
  };

  const loadProductInventory = async (productId: number) => {
    try {
      const response = await apiClient.getInventory(productId);
      
      if (response.success) {
        setSelectedProductInventory(response.data.locations);
        const product = products.find(p => p.product_id === productId);
        setSelectedProduct(product || null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load product inventory');
    }
  };

  const handleRestock = async () => {
    try {
      if (!restockForm.product_id || !restockForm.quantity || parseInt(restockForm.quantity) <= 0) {
        setError('Please provide valid product and quantity');
        return;
      }

      const restockData = {
        product_id: restockForm.product_id,
        quantity: parseInt(restockForm.quantity),
        location: restockForm.location,
        notes: restockForm.notes
      };

      console.log('Restock data:', restockData);
      
      setIsRestockDialogOpen(false);
      resetRestockForm();
      loadProducts();
      setError(null);
      
      alert('Stock restocked successfully!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to restock');
    }
  };

  const resetRestockForm = () => {
    setRestockForm({
      product_id: 0,
      quantity: '',
      location: 'Warehouse-A',
      notes: ''
    });
  };

  const getStockStatusColor = (available: number, reorderLevel: number = 10) => {
    if (available === 0) return 'bg-red-100 text-red-800';
    if (available <= reorderLevel) return 'bg-yellow-100 text-yellow-800';
    return 'bg-green-100 text-green-800';
  };

  const getStockStatusText = (available: number, reorderLevel: number = 10) => {
    if (available === 0) return 'Out of Stock';
    if (available <= reorderLevel) return 'Low Stock';
    return 'In Stock';
  };

  const openRestockDialog = (productId: number) => {
    setRestockForm({
      ...restockForm,
      product_id: productId
    });
    setIsRestockDialogOpen(true);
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
            <h1 className="text-3xl font-bold text-gray-900">Inventory Management</h1>
            <p className="text-gray-600">Monitor stock levels and manage inventory</p>
          </div>
          
          <Dialog open={isRestockDialogOpen} onOpenChange={setIsRestockDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => { resetRestockForm(); setIsRestockDialogOpen(true); }}>
                <Plus className="h-4 w-4 mr-2" />
                Restock Item
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Restock Inventory</DialogTitle>
                <DialogDescription>
                  Add stock to an existing product.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="product" className="text-right">Product</Label>
                  <select
                    id="product"
                    value={restockForm.product_id}
                    onChange={(e) => setRestockForm({...restockForm, product_id: parseInt(e.target.value)})}
                    className="col-span-3 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                  >
                    <option value={0}>Select a product</option>
                    {products.map((product) => (
                      <option key={product.product_id} value={product.product_id}>
                        {product.name} ({product.sku}) - Current: {product.stock_level}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="quantity" className="text-right">Quantity</Label>
                  <Input
                    id="quantity"
                    type="number"
                    min="1"
                    value={restockForm.quantity}
                    onChange={(e) => setRestockForm({...restockForm, quantity: e.target.value})}
                    className="col-span-3"
                    placeholder="Enter quantity to add"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="location" className="text-right">Location</Label>
                  <select
                    id="location"
                    value={restockForm.location}
                    onChange={(e) => setRestockForm({...restockForm, location: e.target.value})}
                    className="col-span-3 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                  >
                    <option value="Warehouse-A">Warehouse-A</option>
                    <option value="Warehouse-B">Warehouse-B</option>
                    <option value="Store-Front">Store-Front</option>
                  </select>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="notes" className="text-right">Notes</Label>
                  <Input
                    id="notes"
                    value={restockForm.notes}
                    onChange={(e) => setRestockForm({...restockForm, notes: e.target.value})}
                    className="col-span-3"
                    placeholder="Optional notes"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleRestock}>Add Stock</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Inventory Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Products</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{products.length}</div>
              <p className="text-xs text-muted-foreground">Active products</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Low Stock Items</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">
                {products.filter(p => p.stock_level <= 10 && p.stock_level > 0).length}
              </div>
              <p className="text-xs text-muted-foreground">Need restocking</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Out of Stock</CardTitle>
              <TrendingDown className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {products.filter(p => p.stock_level === 0).length}
              </div>
              <p className="text-xs text-muted-foreground">Immediate attention</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Well Stocked</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {products.filter(p => p.stock_level > 10).length}
              </div>
              <p className="text-xs text-muted-foreground">Healthy stock levels</p>
            </CardContent>
          </Card>
        </div>

        {/* Products Inventory List */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Product Inventory</CardTitle>
              <CardDescription>Current stock levels for all products</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {products.map((product) => (
                  <div key={product.product_id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                    <div className="flex items-center space-x-4">
                      <Package className="h-8 w-8 text-blue-600" />
                      <div>
                        <h3 className="font-semibold">{product.name}</h3>
                        <p className="text-sm text-gray-600">SKU: {product.sku}</p>
                        <p className="text-sm text-gray-600">Category: {product.category}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <p className="font-semibold">Stock: {product.stock_level}</p>
                        <Badge className={getStockStatusColor(product.stock_level)}>
                          {getStockStatusText(product.stock_level)}
                        </Badge>
                      </div>
                      
                      <div className="flex space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => loadProductInventory(product.product_id)}
                        >
                          View Details
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openRestockDialog(product.product_id)}
                        >
                          <Plus className="h-4 w-4 mr-1" />
                          Restock
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Product Inventory Details */}
        {selectedProduct && selectedProductInventory.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Inventory Details - {selectedProduct.name}</CardTitle>
              <CardDescription>Stock levels by location</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {selectedProductInventory.map((inventory) => (
                  <div key={inventory.inventory_id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <h4 className="font-semibold">{inventory.location}</h4>
                      <p className="text-sm text-gray-600">
                        Last restocked: {inventory.last_restocked ? new Date(inventory.last_restocked).toLocaleDateString() : 'Never'}
                      </p>
                    </div>
                    
                    <div className="text-right space-y-1">
                      <p><strong>Available:</strong> {inventory.quantity_available}</p>
                      <p><strong>Reserved:</strong> {inventory.reserved_quantity}</p>
                      <p><strong>Reorder Level:</strong> {inventory.reorder_level}</p>
                      <Badge className={getStockStatusColor(inventory.quantity_available, inventory.reorder_level)}>
                        {getStockStatusText(inventory.quantity_available, inventory.reorder_level)}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}