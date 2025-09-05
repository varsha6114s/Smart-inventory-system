import React, { useState, useMemo } from 'react';
import { Product, ProductFormData, Inventory } from '../types';
import { searchProducts, sortProducts, validateProductForm, formatCurrency, formatDate } from '../utils/inventoryUtils';
import { categories } from '../data/mockData';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Plus, Search, Edit, Trash2, Package, AlertTriangle } from 'lucide-react';

interface ProductManagementProps {
  products: Product[];
  inventory: Inventory[];
  onAddProduct: (product: ProductFormData) => void;
  onUpdateProduct: (id: number, product: Partial<Product>) => void;
  onDeleteProduct: (id: number) => void;
}

export const ProductManagement: React.FC<ProductManagementProps> = ({
  products,
  inventory,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState<'name' | 'price' | 'category' | 'createdAt'>('name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState<ProductFormData>({
    name: '',
    description: '',
    category: '',
    price: 0,
    sku: '',
    supplierId: 1,
    reorderLevel: 10,
    initialStock: 0,
    location: 'Warehouse-A'
  });
  const [formErrors, setFormErrors] = useState<string[]>([]);

  const filteredProducts = useMemo(() => {
    let filtered = searchProducts(products, searchTerm, selectedCategory === 'all' ? undefined : selectedCategory);
    return sortProducts(filtered, sortBy, sortDirection);
  }, [products, searchTerm, selectedCategory, sortBy, sortDirection]);

  const getProductStock = (productId: number) => {
    const inventoryItem = inventory.find(inv => inv.productId === productId);
    return inventoryItem ? inventoryItem.quantityAvailable : 0;
  };

  const getProductStockStatus = (productId: number) => {
    const inventoryItem = inventory.find(inv => inv.productId === productId);
    if (!inventoryItem) return 'out_of_stock';
    if (inventoryItem.quantityAvailable === 0) return 'out_of_stock';
    if (inventoryItem.quantityAvailable <= inventoryItem.reorderLevel) return 'low_stock';
    return 'well_stocked';
  };

  const handleAddProduct = () => {
    const validation = validateProductForm(formData);
    if (!validation.isValid) {
      setFormErrors(validation.errors);
      return;
    }

    const newProduct: Product = {
      id: Date.now(),
      name: formData.name,
      description: formData.description,
      category: formData.category,
      price: formData.price,
      sku: formData.sku,
      supplierId: formData.supplierId,
      isActive: true,
      createdAt: new Date().toISOString()
    };

    onAddProduct(formData);
    setFormData({
      name: '',
      description: '',
      category: '',
      price: 0,
      sku: '',
      supplierId: 1,
      reorderLevel: 10,
      initialStock: 0,
      location: 'Warehouse-A'
    });
    setIsAddDialogOpen(false);
    setFormErrors([]);
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      category: product.category,
      price: product.price,
      sku: product.sku,
      supplierId: product.supplierId,
      reorderLevel: 10,
      initialStock: 0,
      location: 'Warehouse-A'
    });
    setIsEditDialogOpen(true);
  };

  const handleUpdateProduct = () => {
    if (!editingProduct) return;

    const validation = validateProductForm(formData);
    if (!validation.isValid) {
      setFormErrors(validation.errors);
      return;
    }

    onUpdateProduct(editingProduct.id, {
      name: formData.name,
      description: formData.description,
      category: formData.category,
      price: formData.price,
      sku: formData.sku,
      supplierId: formData.supplierId
    });

    setIsEditDialogOpen(false);
    setEditingProduct(null);
    setFormErrors([]);
  };

  const handleDeleteProduct = (id: number) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      onDeleteProduct(id);
    }
  };

  const ProductForm = ({ isEdit = false }) => (
    <div className="space-y-4">
      {formErrors.length > 0 && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <ul className="list-disc list-inside">
              {formErrors.map((error, index) => (
                <li key={index}>{error}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="name">Product Name *</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Enter product name"
          />
        </div>
        <div>
          <Label htmlFor="sku">SKU *</Label>
          <Input
            id="sku"
            value={formData.sku}
            onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
            placeholder="Enter SKU"
          />
        </div>
      </div>

      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Enter product description"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="category">Category *</Label>
          <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
            <SelectTrigger>
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((category) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="price">Price *</Label>
          <Input
            id="price"
            type="number"
            step="0.01"
            value={formData.price}
            onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
            placeholder="0.00"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="reorderLevel">Reorder Level</Label>
          <Input
            id="reorderLevel"
            type="number"
            value={formData.reorderLevel}
            onChange={(e) => setFormData({ ...formData, reorderLevel: parseInt(e.target.value) || 0 })}
            placeholder="10"
          />
        </div>
        {!isEdit && (
          <div>
            <Label htmlFor="initialStock">Initial Stock</Label>
            <Input
              id="initialStock"
              type="number"
              value={formData.initialStock}
              onChange={(e) => setFormData({ ...formData, initialStock: parseInt(e.target.value) || 0 })}
              placeholder="0"
            />
          </div>
        )}
      </div>

      <div className="flex justify-end space-x-2">
        <Button variant="outline" onClick={() => {
          setIsAddDialogOpen(false);
          setIsEditDialogOpen(false);
          setFormErrors([]);
        }}>
          Cancel
        </Button>
        <Button onClick={isEdit ? handleUpdateProduct : handleAddProduct}>
          {isEdit ? 'Update Product' : 'Add Product'}
        </Button>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Product Management</h2>
          <p className="text-gray-600">Manage your product catalog and inventory</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Product
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add New Product</DialogTitle>
              <DialogDescription>
                Create a new product in your inventory system
              </DialogDescription>
            </DialogHeader>
            <ProductForm />
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Product Catalog</CardTitle>
          <CardDescription>
            Search, filter, and manage your products
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search products by name, SKU, or description..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={`${sortBy}-${sortDirection}`} onValueChange={(value) => {
                  const [field, direction] = value.split('-');
                  setSortBy(field as any);
                  setSortDirection(direction as any);
                }}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="name-asc">Name A-Z</SelectItem>
                    <SelectItem value="name-desc">Name Z-A</SelectItem>
                    <SelectItem value="price-asc">Price Low-High</SelectItem>
                    <SelectItem value="price-desc">Price High-Low</SelectItem>
                    <SelectItem value="category-asc">Category A-Z</SelectItem>
                    <SelectItem value="createdAt-desc">Newest First</SelectItem>
                    <SelectItem value="createdAt-asc">Oldest First</SelectItem>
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
                    <TableHead>Category</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Stock</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProducts.map((product) => {
                    const stock = getProductStock(product.id);
                    const stockStatus = getProductStockStatus(product.id);
                    return (
                      <TableRow key={product.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{product.name}</div>
                            <div className="text-sm text-gray-500 truncate max-w-xs">
                              {product.description}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="font-mono text-sm">{product.sku}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{product.category}</Badge>
                        </TableCell>
                        <TableCell className="font-medium">
                          {formatCurrency(product.price)}
                        </TableCell>
                        <TableCell className="font-medium">{stock}</TableCell>
                        <TableCell>
                          <Badge 
                            variant="outline" 
                            className={
                              stockStatus === 'out_of_stock' 
                                ? 'bg-red-100 text-red-800 border-red-200'
                                : stockStatus === 'low_stock'
                                ? 'bg-orange-100 text-orange-800 border-orange-200'
                                : 'bg-green-100 text-green-800 border-green-200'
                            }
                          >
                            {stockStatus === 'out_of_stock' ? 'Out of Stock' :
                             stockStatus === 'low_stock' ? 'Low Stock' : 'Well Stocked'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-gray-500">
                          {formatDate(product.createdAt)}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEditProduct(product)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteProduct(product.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            {filteredProducts.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <Package className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>No products found matching your criteria</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Product</DialogTitle>
            <DialogDescription>
              Update product information
            </DialogDescription>
          </DialogHeader>
          <ProductForm isEdit={true} />
        </DialogContent>
      </Dialog>
    </div>
  );
};
