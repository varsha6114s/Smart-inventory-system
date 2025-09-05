from flask import Flask, request, jsonify
from flask_restful import Api, Resource
from flask_cors import CORS
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt
from database import db, init_db
from auth import init_auth, authenticate_user, create_tokens, check_permission, get_current_user
from models import Product, Inventory, Order, OrderItem, StockMovement, Alert, User, OrderStatus, MovementType
from alerts import alert_system
from datetime import datetime
import os
from dotenv import load_dotenv
import logging
from sqlalchemy import or_, and_

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize Flask app
app = Flask(__name__)

# Configuration
app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'your-secret-key-change-in-production')
app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET_KEY', 'jwt-secret-change-in-production')
app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL', 'sqlite:///inventory.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = False  # For demo purposes

# Initialize extensions
CORS(app)
api = Api(app)
init_db(app)
init_auth(app)

# Health check endpoint
@app.route('/health')
def health_check():
    return {'status': 'healthy', 'timestamp': datetime.utcnow().isoformat()}

# Authentication endpoints
class LoginResource(Resource):
    def post(self):
        try:
            data = request.get_json()
            username = data.get('username')
            password = data.get('password')
            
            if not username or not password:
                return {'error': 'Username and password are required'}, 400
            
            user = authenticate_user(username, password)
            if user:
                access_token, refresh_token = create_tokens(user)
                return {
                    'success': True,
                    'access_token': access_token,
                    'refresh_token': refresh_token,
                    'user': user.to_dict()
                }
            else:
                return {'error': 'Invalid credentials'}, 401
                
        except Exception as e:
            logger.error(f"Login error: {e}")
            return {'error': 'Internal server error'}, 500

class UserProfileResource(Resource):
    @jwt_required()
    def get(self):
        try:
            user = get_current_user()
            if user:
                return {'success': True, 'user': user.to_dict()}
            return {'error': 'User not found'}, 404
        except Exception as e:
            logger.error(f"Profile error: {e}")
            return {'error': 'Internal server error'}, 500

# Product Management Resources
class ProductListResource(Resource):
    @jwt_required()
    def get(self):
        try:
            # Pagination parameters
            page = request.args.get('page', 1, type=int)
            limit = request.args.get('limit', 20, type=int)
            search = request.args.get('search', '')
            category = request.args.get('category', '')
            
            # Build query
            query = Product.query.filter_by(is_active=True)
            
            if search:
                query = query.filter(or_(
                    Product.name.ilike(f'%{search}%'),
                    Product.sku.ilike(f'%{search}%'),
                    Product.description.ilike(f'%{search}%')
                ))
            
            if category:
                query = query.filter(Product.category == category)
            
            # Get total count
            total_items = query.count()
            
            # Apply pagination
            products = query.offset((page - 1) * limit).limit(limit).all()
            
            # Get stock levels for each product
            products_with_stock = []
            for product in products:
                product_dict = product.to_dict()
                # Get total stock across all locations
                total_stock = db.session.query(db.func.sum(Inventory.quantity_available))\
                    .filter_by(product_id=product.product_id).scalar() or 0
                product_dict['stock_level'] = total_stock
                products_with_stock.append(product_dict)
            
            return {
                'success': True,
                'data': {
                    'products': products_with_stock,
                    'pagination': {
                        'current_page': page,
                        'total_pages': (total_items + limit - 1) // limit,
                        'total_items': total_items,
                        'items_per_page': limit
                    }
                }
            }
            
        except Exception as e:
            logger.error(f"Product list error: {e}")
            return {'error': 'Internal server error'}, 500
    
    @jwt_required()
    def post(self):
        try:
            data = request.get_json()
            
            # Validate required fields
            required_fields = ['name', 'price', 'sku']
            for field in required_fields:
                if not data.get(field):
                    return {'error': f'{field} is required'}, 400
            
            # Check if SKU already exists
            existing_product = Product.query.filter_by(sku=data['sku']).first()
            if existing_product:
                return {'error': 'SKU already exists'}, 400
            
            # Create product
            product = Product(
                name=data['name'],
                description=data.get('description', ''),
                category=data.get('category', ''),
                price=data['price'],
                sku=data['sku'],
                supplier_id=data.get('supplier_id'),
                weight=data.get('weight'),
                dimensions=data.get('dimensions'),
                barcode=data.get('barcode'),
                tax_category=data.get('tax_category')
            )
            
            db.session.add(product)
            db.session.flush()  # Get the product ID
            
            # Create initial inventory record
            inventory = Inventory(
                product_id=product.product_id,
                location=data.get('location', 'Warehouse-A'),
                quantity_available=data.get('initial_stock', 0),
                reorder_level=data.get('reorder_level', 10)
            )
            
            db.session.add(inventory)
            
            # Create stock movement record if initial stock > 0
            if data.get('initial_stock', 0) > 0:
                movement = StockMovement(
                    product_id=product.product_id,
                    location=data.get('location', 'Warehouse-A'),
                    movement_type=MovementType.IN,
                    quantity=data.get('initial_stock', 0),
                    reference_type='initial_stock',
                    notes='Initial stock entry'
                )
                db.session.add(movement)
            
            db.session.commit()
            
            return {
                'success': True,
                'data': product.to_dict(),
                'message': 'Product created successfully'
            }, 201
            
        except Exception as e:
            logger.error(f"Product creation error: {e}")
            db.session.rollback()
            return {'error': 'Internal server error'}, 500

class ProductResource(Resource):
    @jwt_required()
    def get(self, product_id):
        try:
            product = Product.query.get(product_id)
            if not product or not product.is_active:
                return {'error': 'Product not found'}, 404
            
            product_dict = product.to_dict()
            
            # Get inventory information
            inventory_items = Inventory.query.filter_by(product_id=product_id).all()
            product_dict['inventory'] = [inv.to_dict() for inv in inventory_items]
            
            return {'success': True, 'data': product_dict}
            
        except Exception as e:
            logger.error(f"Product get error: {e}")
            return {'error': 'Internal server error'}, 500

# Inventory Management Resources
class InventoryResource(Resource):
    @jwt_required()
    def get(self, product_id):
        try:
            inventory_items = Inventory.query.filter_by(product_id=product_id).all()
            if not inventory_items:
                return {'error': 'Inventory not found'}, 404
            
            total_available = sum(inv.quantity_available for inv in inventory_items)
            total_reserved = sum(inv.reserved_quantity for inv in inventory_items)
            
            return {
                'success': True,
                'data': {
                    'product_id': product_id,
                    'locations': [inv.to_dict() for inv in inventory_items],
                    'total_available': total_available,
                    'total_reserved': total_reserved
                }
            }
            
        except Exception as e:
            logger.error(f"Inventory get error: {e}")
            return {'error': 'Internal server error'}, 500

# Order Management Resources
class OrderListResource(Resource):
    @jwt_required()
    def get(self):
        try:
            page = request.args.get('page', 1, type=int)
            limit = request.args.get('limit', 20, type=int)
            status = request.args.get('status', '')
            
            query = Order.query
            
            if status:
                query = query.filter(Order.order_status == status)
            
            total_items = query.count()
            orders = query.order_by(Order.created_at.desc())\
                         .offset((page - 1) * limit)\
                         .limit(limit).all()
            
            return {
                'success': True,
                'data': {
                    'orders': [order.to_dict() for order in orders],
                    'pagination': {
                        'current_page': page,
                        'total_pages': (total_items + limit - 1) // limit,
                        'total_items': total_items,
                        'items_per_page': limit
                    }
                }
            }
            
        except Exception as e:
            logger.error(f"Order list error: {e}")
            return {'error': 'Internal server error'}, 500
    
    @jwt_required()
    def post(self):
        try:
            data = request.get_json()
            
            customer_id = data.get('customer_id')
            items = data.get('items', [])
            shipping_address = data.get('shipping_address')
            
            if not customer_id or not items or not shipping_address:
                return {'error': 'customer_id, items, and shipping_address are required'}, 400
            
            # Validate and calculate totals
            total_amount = 0
            order_items_data = []
            
            for item in items:
                product_id = item['product_id']
                quantity = item['quantity']
                
                product = Product.query.get(product_id)
                if not product or not product.is_active:
                    return {'error': f'Product {product_id} not found or inactive'}, 404
                
                # Check stock availability
                total_available = db.session.query(db.func.sum(Inventory.quantity_available))\
                    .filter_by(product_id=product_id).scalar() or 0
                
                if total_available < quantity:
                    return {'error': f'Insufficient stock for product {product.name}'}, 400
                
                unit_price = product.price
                subtotal = unit_price * quantity
                total_amount += subtotal
                
                order_items_data.append({
                    'product_id': product_id,
                    'quantity': quantity,
                    'unit_price': unit_price,
                    'subtotal': subtotal
                })
            
            # Create order
            order = Order(
                customer_id=customer_id,
                total_amount=total_amount,
                shipping_address=shipping_address,
                billing_address=data.get('billing_address', shipping_address),
                order_notes=data.get('order_notes', '')
            )
            
            db.session.add(order)
            db.session.flush()  # Get order ID
            
            # Create order items
            for item_data in order_items_data:
                order_item = OrderItem(
                    order_id=order.order_id,
                    **item_data
                )
                db.session.add(order_item)
            
            db.session.commit()
            
            return {
                'success': True,
                'data': order.to_dict(),
                'message': 'Order created successfully'
            }, 201
            
        except Exception as e:
            logger.error(f"Order creation error: {e}")
            db.session.rollback()
            return {'error': 'Internal server error'}, 500

class OrderResource(Resource):
    @jwt_required()
    def get(self, order_id):
        try:
            order = Order.query.get(order_id)
            if not order:
                return {'error': 'Order not found'}, 404
            
            return {'success': True, 'data': order.to_dict()}
            
        except Exception as e:
            logger.error(f"Order get error: {e}")
            return {'error': 'Internal server error'}, 500

# Alert Management Resources
class AlertListResource(Resource):
    @jwt_required()
    def get(self):
        try:
            alerts = alert_system.get_active_alerts()
            return {'success': True, 'data': alerts}
        except Exception as e:
            logger.error(f"Alert list error: {e}")
            return {'error': 'Internal server error'}, 500

# Dashboard Analytics
class DashboardResource(Resource):
    @jwt_required()
    def get(self):
        try:
            # Get key metrics
            total_products = Product.query.filter_by(is_active=True).count()
            total_orders = Order.query.count()
            pending_orders = Order.query.filter_by(order_status=OrderStatus.PENDING).count()
            
            # Low stock items
            low_stock_count = db.session.query(Inventory).join(Product)\
                .filter(Inventory.quantity_available <= Inventory.reorder_level,
                       Product.is_active == True).count()
            
            # Recent orders
            recent_orders = Order.query.order_by(Order.created_at.desc()).limit(5).all()
            
            # Active alerts
            active_alerts = Alert.query.filter_by(is_acknowledged=False).count()
            
            return {
                'success': True,
                'data': {
                    'metrics': {
                        'total_products': total_products,
                        'total_orders': total_orders,
                        'pending_orders': pending_orders,
                        'low_stock_items': low_stock_count,
                        'active_alerts': active_alerts
                    },
                    'recent_orders': [order.to_dict() for order in recent_orders]
                }
            }
            
        except Exception as e:
            logger.error(f"Dashboard error: {e}")
            return {'error': 'Internal server error'}, 500

# Register API endpoints
api.add_resource(LoginResource, '/api/auth/login')
api.add_resource(UserProfileResource, '/api/auth/profile')
api.add_resource(ProductListResource, '/api/products')
api.add_resource(ProductResource, '/api/products/<int:product_id>')
api.add_resource(InventoryResource, '/api/inventory/<int:product_id>')
api.add_resource(OrderListResource, '/api/orders')
api.add_resource(OrderResource, '/api/orders/<int:order_id>')
api.add_resource(AlertListResource, '/api/alerts')
api.add_resource(DashboardResource, '/api/dashboard')

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)