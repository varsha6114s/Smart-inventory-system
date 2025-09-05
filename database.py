from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from datetime import datetime
import os

db = SQLAlchemy()
migrate = Migrate()

def init_db(app):
    """Initialize database with Flask app"""
    db.init_app(app)
    migrate.init_app(app, db)
    
    with app.app_context():
        # Create all tables
        db.create_all()
        
        # Create indexes for performance
        create_performance_indexes()

def create_performance_indexes():
    """Create database indexes for optimal performance"""
    try:
        # Product indexes
        db.engine.execute("CREATE INDEX IF NOT EXISTS idx_products_sku ON products(sku);")
        db.engine.execute("CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);")
        db.engine.execute("CREATE INDEX IF NOT EXISTS idx_products_active ON products(is_active);")
        
        # Inventory indexes
        db.engine.execute("CREATE INDEX IF NOT EXISTS idx_inventory_product ON inventory(product_id);")
        db.engine.execute("CREATE INDEX IF NOT EXISTS idx_inventory_location ON inventory(location);")
        db.engine.execute("CREATE INDEX IF NOT EXISTS idx_inventory_available ON inventory(quantity_available);")
        
        # Order indexes
        db.engine.execute("CREATE INDEX IF NOT EXISTS idx_orders_customer ON orders(customer_id);")
        db.engine.execute("CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(order_status);")
        db.engine.execute("CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at);")
        
        # Order items indexes
        db.engine.execute("CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);")
        db.engine.execute("CREATE INDEX IF NOT EXISTS idx_order_items_product ON order_items(product_id);")
        
        # Stock movements indexes
        db.engine.execute("CREATE INDEX IF NOT EXISTS idx_stock_movements_product ON stock_movements(product_id);")
        db.engine.execute("CREATE INDEX IF NOT EXISTS idx_stock_movements_type ON stock_movements(movement_type);")
        db.engine.execute("CREATE INDEX IF NOT EXISTS idx_stock_movements_created ON stock_movements(created_at);")
        
        # Alerts indexes
        db.engine.execute("CREATE INDEX IF NOT EXISTS idx_alerts_product ON alerts(product_id);")
        db.engine.execute("CREATE INDEX IF NOT EXISTS idx_alerts_type ON alerts(alert_type);")
        db.engine.execute("CREATE INDEX IF NOT EXISTS idx_alerts_acknowledged ON alerts(is_acknowledged);")
        
        print("Database indexes created successfully")
    except Exception as e:
        print(f"Error creating indexes: {e}")