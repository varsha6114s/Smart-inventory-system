# Smart Inventory & Order Management System

A comprehensive, full-featured inventory and order management system built with React, TypeScript, and modern web technologies. This system provides real-time inventory tracking, order processing, and business analytics in a beautiful, responsive interface.

## 🚀 Features

### 📊 Dashboard Overview
- **Real-time Metrics**: Total products, low stock items, out of stock alerts, and revenue tracking
- **Quick Actions**: Easy navigation to key functions
- **Alert System**: Automated notifications for low stock and out of stock items
- **Visual Analytics**: Color-coded status indicators and progress tracking

### 🛍️ Product Management
- **Complete CRUD Operations**: Add, edit, delete, and view products
- **Advanced Search & Filtering**: Search by name, SKU, description, or category
- **Smart Sorting**: Sort by name, price, category, or creation date
- **Stock Level Integration**: Real-time stock status for each product
- **Form Validation**: Comprehensive validation with helpful error messages

### 📦 Inventory Dashboard
- **Real-time Stock Tracking**: Live inventory levels across multiple locations
- **Color-coded Status**: Visual indicators for stock levels (Out of Stock, Low Stock, Well Stocked)
- **Restock Management**: Individual and bulk restock functionality
- **Location Management**: Track inventory across multiple warehouses
- **Reorder Level Alerts**: Automated notifications when stock falls below reorder levels

### 🛒 Order Management
- **Order Creation**: Create new orders with automatic stock validation
- **Stock Reservation**: Automatic inventory reservation when orders are placed
- **Status Tracking**: Complete order lifecycle management (Pending → Processing → Shipped → Delivered)
- **Order Cancellation**: Cancel orders with automatic stock release
- **Customer Integration**: Full customer management and order history

### 🔔 Alert System
- **Automated Alerts**: Low stock, out of stock, and reorder notifications
- **Severity Levels**: Critical, high, medium, and low priority alerts
- **Dismissible Notifications**: Mark alerts as read or dismiss all
- **Real-time Updates**: Alerts update automatically as inventory changes

## 🛠️ Technology Stack

- **Frontend**: React 18 with TypeScript
- **UI Framework**: shadcn/ui component library
- **Styling**: Tailwind CSS
- **Build Tool**: Vite
- **State Management**: React hooks (useState, useMemo, useCallback)
- **Data Storage**: In-memory state (no external dependencies)
- **Icons**: Lucide React

## 📁 Project Structure

```
src/
├── components/
│   ├── ProductManagement.tsx    # Product CRUD operations
│   ├── InventoryDashboard.tsx   # Inventory tracking and management
│   ├── OrderManagement.tsx      # Order processing and tracking
│   └── ui/                      # shadcn/ui components
├── data/
│   └── mockData.ts              # Sample data and mock datasets
├── types/
│   └── index.ts                 # TypeScript interfaces and types
├── utils/
│   └── inventoryUtils.ts        # Business logic and utility functions
├── pages/
│   └── Index.tsx                # Main dashboard and navigation
└── main.tsx                     # Application entry point
```

## 🚀 Getting Started

### Prerequisites
- Node.js 16+ 
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd smart-inventory-system
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:5173`

### Build for Production

```bash
npm run build
```

The built files will be in the `dist/` directory.

## 📊 Sample Data

The system comes pre-loaded with realistic sample data including:

- **12+ Products**: Electronics, furniture, and clothing items
- **Multiple Categories**: Electronics, Furniture, Clothing
- **Varied Stock Levels**: Some items well-stocked, others low or out of stock
- **Customer Data**: 5 sample customers with contact information
- **Order History**: Sample orders in various statuses
- **Inventory Locations**: Multiple warehouse locations

## 🎯 Key Features in Detail

### Product Management
- **Add Products**: Complete product information with validation
- **Edit Products**: Update product details and pricing
- **Delete Products**: Soft delete (mark as inactive)
- **Search & Filter**: Find products by name, SKU, or category
- **Stock Integration**: Real-time stock level display

### Inventory Tracking
- **Multi-location Support**: Track inventory across warehouses
- **Stock Status Indicators**: Visual status (Out of Stock, Low Stock, Well Stocked)
- **Restock Operations**: Individual and bulk restock functionality
- **Reorder Level Management**: Set and monitor reorder thresholds
- **Stock Movement History**: Track when items were last restocked

### Order Processing
- **Order Creation**: Create orders with customer and item selection
- **Stock Validation**: Automatic stock availability checking
- **Status Management**: Complete order lifecycle tracking
- **Stock Reservation**: Reserve inventory when orders are placed
- **Order Cancellation**: Release reserved stock when orders are cancelled

### Business Logic
- **Stock Validation**: Prevent negative inventory
- **Automatic Alerts**: Generate alerts for low stock conditions
- **Revenue Tracking**: Calculate total revenue from delivered orders
- **Inventory Calculations**: Real-time stock level calculations

## 🎨 UI/UX Features

- **Responsive Design**: Works on desktop, tablet, and mobile
- **Modern Interface**: Clean, professional design using shadcn/ui
- **Color-coded Status**: Intuitive visual indicators
- **Interactive Tables**: Sortable, filterable data tables
- **Modal Dialogs**: Clean forms and detailed views
- **Toast Notifications**: User feedback for actions
- **Loading States**: Smooth user experience

## 🔧 Customization

### Adding New Product Categories
Edit `src/data/mockData.ts` and add new categories to the `categories` array.

### Modifying Business Logic
Update functions in `src/utils/inventoryUtils.ts` to customize business rules.

### Styling Changes
Modify Tailwind classes in components or update `src/index.css` for global styles.

## 📈 Performance Features

- **Optimized Re-renders**: Using React.memo and useMemo
- **Efficient State Management**: Minimal state updates
- **Fast Search**: Optimized filtering and sorting
- **Lazy Loading**: Components load as needed
- **Responsive Images**: Optimized asset loading

## 🧪 Testing

The application includes comprehensive error handling and validation:

- **Form Validation**: Client-side validation for all forms
- **Stock Validation**: Prevents invalid inventory operations
- **Error Boundaries**: Graceful error handling
- **Type Safety**: Full TypeScript coverage

## 🚀 Deployment

### GitHub Pages
1. Build the project: `npm run build`
2. Deploy the `dist/` folder to GitHub Pages

### Netlify/Vercel
1. Connect your GitHub repository
2. Set build command: `npm run build`
3. Set publish directory: `dist`

### Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "preview"]
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- [shadcn/ui](https://ui.shadcn.com/) for the beautiful component library
- [Tailwind CSS](https://tailwindcss.com/) for the utility-first CSS framework
- [Lucide React](https://lucide.dev/) for the icon library
- [Vite](https://vitejs.dev/) for the fast build tool

## 📞 Support

For support or questions, please open an issue in the GitHub repository.

---

**Built with ❤️ using React, TypeScript, and modern web technologies.**