// Use relative URL for API calls to work in both development and production
const API_BASE_URL = '/api';

class ApiClient {
  private token: string | null = null;

  constructor() {
    this.token = localStorage.getItem('access_token');
  }

  setToken(token: string) {
    this.token = token;
    localStorage.setItem('access_token', token);
  }

  clearToken() {
    this.token = null;
    localStorage.removeItem('access_token');
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      // Handle different response types
      let data;
      const contentType = response.headers.get('content-type');
      
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        data = { error: 'Invalid response format' };
      }

      if (response.status === 401) {
        this.clearToken();
        window.location.href = '/login';
        throw new Error('Unauthorized');
      }

      if (!response.ok) {
        throw new Error(data.error || `Request failed with status ${response.status}`);
      }

      return data;
    } catch (error) {
      // If API is not available, return mock data for demo purposes
      console.warn('API not available, using mock data:', error);
      return this.getMockData(endpoint);
    }
  }

  // Mock data for demo when backend is not available
  private getMockData(endpoint: string) {
    if (endpoint === '/auth/login') {
      return {
        success: true,
        access_token: 'mock-token-' + Date.now(),
        refresh_token: 'mock-refresh-token',
        user: {
          user_id: 1,
          username: 'demo-admin',
          email: 'admin@inventory.com',
          role: 'admin',
          is_active: true
        }
      };
    }

    if (endpoint === '/auth/profile') {
      return {
        success: true,
        user: {
          user_id: 1,
          username: 'demo-admin',
          email: 'admin@inventory.com',
          role: 'admin',
          is_active: true
        }
      };
    }

    if (endpoint.includes('/products')) {
      return {
        success: true,
        data: {
          products: [
            {
              product_id: 1,
              name: 'Wireless Bluetooth Headphones',
              description: 'High-quality wireless headphones with noise cancellation',
              category: 'Electronics',
              price: 99.99,
              sku: 'WBH-001',
              stock_level: 45,
              is_active: true,
              created_at: new Date().toISOString()
            },
            {
              product_id: 2,
              name: 'Smart Watch',
              description: 'Advanced fitness tracking smartwatch',
              category: 'Electronics',
              price: 199.99,
              sku: 'SW-002',
              stock_level: 8,
              is_active: true,
              created_at: new Date().toISOString()
            },
            {
              product_id: 3,
              name: 'Laptop Stand',
              description: 'Ergonomic adjustable laptop stand',
              category: 'Office',
              price: 49.99,
              sku: 'LS-003',
              stock_level: 0,
              is_active: true,
              created_at: new Date().toISOString()
            }
          ],
          pagination: {
            current_page: 1,
            total_pages: 1,
            total_items: 3,
            items_per_page: 20
          }
        }
      };
    }

    if (endpoint.includes('/orders')) {
      return {
        success: true,
        data: {
          orders: [
            {
              order_id: 1,
              customer_id: 101,
              order_status: 'pending',
              total_amount: 299.98,
              created_at: new Date().toISOString(),
              items: [
                { product_id: 1, quantity: 2, unit_price: 99.99 },
                { product_id: 2, quantity: 1, unit_price: 199.99 }
              ]
            },
            {
              order_id: 2,
              customer_id: 102,
              order_status: 'shipped',
              total_amount: 49.99,
              created_at: new Date(Date.now() - 86400000).toISOString(),
              items: [
                { product_id: 3, quantity: 1, unit_price: 49.99 }
              ]
            }
          ],
          pagination: {
            current_page: 1,
            total_pages: 1,
            total_items: 2,
            items_per_page: 20
          }
        }
      };
    }

    if (endpoint === '/dashboard') {
      return {
        success: true,
        data: {
          metrics: {
            total_products: 3,
            total_orders: 2,
            pending_orders: 1,
            low_stock_items: 1,
            active_alerts: 2
          },
          recent_orders: [
            {
              order_id: 1,
              customer_id: 101,
              order_status: 'pending',
              total_amount: 299.98,
              created_at: new Date().toISOString(),
              items: []
            }
          ]
        }
      };
    }

    if (endpoint === '/alerts') {
      return {
        success: true,
        data: [
          {
            alert_id: 1,
            alert_type: 'low_stock',
            product_id: 2,
            message: 'Smart Watch (SW-002) is running low on stock. Current: 8, Reorder level: 10',
            severity: 'medium',
            is_acknowledged: false,
            created_at: new Date().toISOString()
          },
          {
            alert_id: 2,
            alert_type: 'out_of_stock',
            product_id: 3,
            message: 'Laptop Stand (LS-003) is out of stock',
            severity: 'critical',
            is_acknowledged: false,
            created_at: new Date().toISOString()
          }
        ]
      };
    }

    return { success: false, error: 'Endpoint not found' };
  }

  // Authentication
  async login(username: string, password: string) {
    const response = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    
    if (response.success) {
      this.setToken(response.access_token);
    }
    
    return response;
  }

  async getProfile() {
    return this.request('/auth/profile');
  }

  // Products
  async getProducts(params: {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
  } = {}) {
    const queryString = new URLSearchParams(
      Object.entries(params).filter(([_, value]) => value !== undefined)
    ).toString();
    
    return this.request(`/products?${queryString}`);
  }

  async getProduct(id: number) {
    return this.request(`/products/${id}`);
  }

  async createProduct(product: {
    name: string;
    description?: string;
    category?: string;
    price: number;
    sku: string;
    initial_stock?: number;
    reorder_level?: number;
  }) {
    return this.request('/products', {
      method: 'POST',
      body: JSON.stringify(product),
    });
  }

  async updateProduct(id: number, product: Partial<{
    name: string;
    description: string;
    category: string;
    price: number;
  }>) {
    return this.request(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(product),
    });
  }

  async deleteProduct(id: number) {
    return this.request(`/products/${id}`, {
      method: 'DELETE',
    });
  }

  // Inventory
  async getInventory(productId: number) {
    return this.request(`/inventory/${productId}`);
  }

  // Orders
  async getOrders(params: {
    page?: number;
    limit?: number;
    status?: string;
  } = {}) {
    const queryString = new URLSearchParams(
      Object.entries(params).filter(([_, value]) => value !== undefined)
    ).toString();
    
    return this.request(`/orders?${queryString}`);
  }

  async getOrder(id: number) {
    return this.request(`/orders/${id}`);
  }

  async createOrder(order: {
    customer_id: number;
    items: Array<{
      product_id: number;
      quantity: number;
    }>;
    shipping_address: string;
    billing_address?: string;
    order_notes?: string;
  }) {
    return this.request('/orders', {
      method: 'POST',
      body: JSON.stringify(order),
    });
  }

  // Alerts
  async getAlerts() {
    return this.request('/alerts');
  }

  // Dashboard
  async getDashboard() {
    return this.request('/dashboard');
  }
}

export const apiClient = new ApiClient();