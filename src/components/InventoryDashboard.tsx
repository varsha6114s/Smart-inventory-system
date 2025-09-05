import React, { useState, useMemo } from 'react';
import { Product, Inventory, InventoryUpdate } from '../types';
import { 
  calculateStockStatus, 
  getStockStatusColor, 
  getStockStatusText, 
  formatCurrency, 
  formatDate 
} from '../utils/inventoryUtils';
import { locations } from '../data/mockData';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Package, AlertTriangle, TrendingUp, TrendingDown, RefreshCw, Plus } from 'lucide-react';

interface InventoryDashboardProps {
  products: Product[];
  inventory: Inventory[];
  onUpdateInventory: (update: InventoryUpdate) => void;
  onBulkRestock: (updates: InventoryUpdate[]) => void;
}

export const InventoryDashboard: React.FC<InventoryDashboardProps> = ({
  products,
  inventory,
  onUpdateInventory,
  onBulkRestock
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [isRestockDialogOpen, setIsRestockDialogOpen] = useState(false);
  const [isBulkRestockDialogOpen, setIsBulkRestockDialogOpen] = useState(false);
  const [restockData, setRestockData] = useState<InventoryUpdate>({
    productId: 0,
    quantity: 0,
    location: 'Warehouse-A',
    notes: ''
  });
  const [bulkRestockData, setBulkRestockData] = useState<InventoryUpdate[]>([]);

  const inventoryWithProducts = useMemo(() => {
    return inventory.map(inv => {
      const product = products.find(p => p.id === inv.productId);
      return {
        ...inv,
        product: product || null
      };
    }).filter(inv => inv.product && inv.product.isActive);
  }, [inventory, products]);

  const filteredInventory = useMemo(() => {
    let filtered = inventoryWithProducts;

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(inv => 
        inv.product?.name.toLowerCase().includes(term) ||
        inv.product?.sku.toLowerCase().includes(term)
      );
    }

    if (selectedLocation !== 'all') {
      filtered = filtered.filter(inv => inv.location === selectedLocation);
    }

    if (selectedStatus !== 'all') {
      filtered = filtered.filter(inv => {
        const status = calculateStockStatus(inv);
        return status === selectedStatus;
      });
    }

    return filtered;
  }, [inventoryWithProducts, searchTerm, selectedLocation, selectedStatus]);

  const inventoryStats = useMemo(() => {
    const total = inventoryWithProducts.length;
    const outOfStock = inventoryWithProducts.filter(inv => inv.quantityAvailable === 0).length;
    const lowStock = inventoryWithProducts.filter(inv => 
      inv.quantityAvailable > 0 && inv.quantityAvailable <= inv.reorderLevel
    ).length;
    const wellStocked = inventoryWithProducts.filter(inv => 
      inv.quantityAvailable > inv.reorderLevel
    ).length;

    return { total, outOfStock, lowStock, wellStocked };
  }, [inventoryWithProducts]);

  const handleRestock = () => {
    if (restockData.productId && restockData.quantity > 0) {
      onUpdateInventory(restockData);
      setRestockData({
        productId: 0,
        quantity: 0,
        location: 'Warehouse-A',
        notes: ''
      });
      setIsRestockDialogOpen(false);
    }
  };

  const handleBulkRestock = () => {
    const validUpdates = bulkRestockData.filter(update => 
      update.productId && update.quantity > 0
    );
    if (validUpdates.length > 0) {
      onBulkRestock(validUpdates);
      setBulkRestockData([]);
      setIsBulkRestockDialogOpen(false);
    }
  };

  const addToBulkRestock = (productId: number, productName: string) => {
    const existingIndex = bulkRestockData.findIndex(item => item.productId === productId);
    if (existingIndex >= 0) {
      const updated = [...bulkRestockData];
      updated[existingIndex].quantity += 10; // Default increment
      setBulkRestockData(updated);
    } else {
      setBulkRestockData([...bulkRestockData, {
        productId,
        quantity: 10,
        location: 'Warehouse-A',
        notes: `Bulk restock for ${productName}`
      }]);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Inventory Dashboard</h2>
          <p className="text-gray-600">Monitor and manage your inventory levels</p>
        </div>
        <div className="flex space-x-2">
          <Dialog open={isBulkRestockDialogOpen} onOpenChange={setIsBulkRestockDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <RefreshCw className="h-4 w-4 mr-2" />
                Bulk Restock
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Bulk Restock</DialogTitle>
                <DialogDescription>
                  Restock multiple products at once
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                {bulkRestockData.length > 0 ? (
                  <div className="space-y-2">
                    {bulkRestockData.map((item, index) => {
                      const product = products.find(p => p.id === item.productId);
                      return (
                        <div key={index} className="flex items-center space-x-2 p-2 border rounded">
                          <div className="flex-1">
                            <div className="font-medium">{product?.name}</div>
                            <div className="text-sm text-gray-500">SKU: {product?.sku}</div>
                          </div>
                          <Input
                            type="number"
                            value={item.quantity}
                            onChange={(e) => {
                              const updated = [...bulkRestockData];
                              updated[index].quantity = parseInt(e.target.value) || 0;
                              setBulkRestockData(updated);
                            }}
                            className="w-20"
                          />
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              const updated = bulkRestockData.filter((_, i) => i !== index);
                              setBulkRestockData(updated);
                            }}
                          >
                            Remove
                          </Button>
                        </div>
                      );
                    })}
                    <div className="flex justify-end space-x-2">
                      <Button variant="outline" onClick={() => setBulkRestockData([])}>
                        Clear All
                      </Button>
                      <Button onClick={handleBulkRestock}>
                        Process Bulk Restock
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Package className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                    <p>No items selected for bulk restock</p>
                    <p className="text-sm">Click "Add to Bulk" on individual products</p>
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>
          <Dialog open={isRestockDialogOpen} onOpenChange={setIsRestockDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Restock Item
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Restock Product</DialogTitle>
                <DialogDescription>
                  Add inventory to a specific product
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="product">Product</Label>
                  <Select 
                    value={restockData.productId.toString()} 
                    onValueChange={(value) => setRestockData({ ...restockData, productId: parseInt(value) })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select product" />
                    </SelectTrigger>
                    <SelectContent>
                      {products.filter(p => p.isActive).map((product) => (
                        <SelectItem key={product.id} value={product.id.toString()}>
                          {product.name} ({product.sku})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="quantity">Quantity</Label>
                  <Input
                    id="quantity"
                    type="number"
                    value={restockData.quantity}
                    onChange={(e) => setRestockData({ ...restockData, quantity: parseInt(e.target.value) || 0 })}
                    placeholder="Enter quantity"
                  />
                </div>
                <div>
                  <Label htmlFor="location">Location</Label>
                  <Select 
                    value={restockData.location} 
                    onValueChange={(value) => setRestockData({ ...restockData, location: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select location" />
                    </SelectTrigger>
                    <SelectContent>
                      {locations.map((location) => (
                        <SelectItem key={location} value={location}>
                          {location}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="notes">Notes (Optional)</Label>
                  <Input
                    id="notes"
                    value={restockData.notes}
                    onChange={(e) => setRestockData({ ...restockData, notes: e.target.value })}
                    placeholder="Add notes about this restock"
                  />
                </div>
                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={() => setIsRestockDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleRestock}>
                    Restock Product
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Products</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{inventoryStats.total}</div>
            <p className="text-xs text-muted-foreground">
              Active products in inventory
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Out of Stock</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{inventoryStats.outOfStock}</div>
            <p className="text-xs text-muted-foreground">
              Products with zero inventory
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock</CardTitle>
            <TrendingDown className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{inventoryStats.lowStock}</div>
            <p className="text-xs text-muted-foreground">
              Products below reorder level
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Well Stocked</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{inventoryStats.wellStocked}</div>
            <p className="text-xs text-muted-foreground">
              Products above reorder level
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Inventory Overview</CardTitle>
          <CardDescription>
            Monitor stock levels and manage inventory
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <Input
                  placeholder="Search products by name or SKU..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Location" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Locations</SelectItem>
                    {locations.map((location) => (
                      <SelectItem key={location} value={location}>
                        {location}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="out_of_stock">Out of Stock</SelectItem>
                    <SelectItem value="low_stock">Low Stock</SelectItem>
                    <SelectItem value="well_stocked">Well Stocked</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>SKU</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Available</TableHead>
                    <TableHead>Reserved</TableHead>
                    <TableHead>Reorder Level</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Last Restocked</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredInventory.map((inv) => {
                    const status = calculateStockStatus(inv);
                    return (
                      <TableRow key={inv.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{inv.product?.name}</div>
                            <div className="text-sm text-gray-500">{inv.product?.category}</div>
                          </div>
                        </TableCell>
                        <TableCell className="font-mono text-sm">{inv.product?.sku}</TableCell>
                        <TableCell>{inv.location}</TableCell>
                        <TableCell className="font-medium">{inv.quantityAvailable}</TableCell>
                        <TableCell className="text-orange-600">{inv.reservedQuantity}</TableCell>
                        <TableCell>{inv.reorderLevel}</TableCell>
                        <TableCell>
                          <Badge 
                            variant="outline" 
                            className={getStockStatusColor(status)}
                          >
                            {getStockStatusText(status)}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-gray-500">
                          {formatDate(inv.lastRestocked)}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setRestockData({
                                  productId: inv.productId,
                                  quantity: 10,
                                  location: inv.location,
                                  notes: ''
                                });
                                setIsRestockDialogOpen(true);
                              }}
                            >
                              Restock
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => addToBulkRestock(inv.productId, inv.product?.name || '')}
                            >
                              Add to Bulk
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            {filteredInventory.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <Package className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>No inventory items found matching your criteria</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
