from models import Alert, Inventory, Product, StockMovement, AlertSeverity
from database import db
from datetime import datetime, timedelta
from sqlalchemy import func
import logging

logger = logging.getLogger(__name__)

class AlertSystem:
    """Automated alert system for inventory management"""
    
    def __init__(self):
        self.alert_thresholds = {
            'low_stock': 0.2,  # 20% of reorder level
            'critical_stock': 0.1,  # 10% of reorder level
            'high_demand': 2.0,  # 2x normal demand
            'out_of_stock': 0
        }
    
    def check_low_stock_alerts(self):
        """Check for low stock conditions and create alerts"""
        try:
            # Query inventory items with low stock
            low_stock_items = db.session.query(Inventory, Product).join(
                Product, Inventory.product_id == Product.product_id
            ).filter(
                Inventory.quantity_available <= Inventory.reorder_level,
                Product.is_active == True
            ).all()
            
            for inventory, product in low_stock_items:
                # Check if alert already exists and is not acknowledged
                existing_alert = Alert.query.filter_by(
                    alert_type='low_stock',
                    product_id=product.product_id,
                    is_acknowledged=False
                ).first()
                
                if not existing_alert:
                    severity = self._determine_stock_severity(inventory)
                    message = f"Low stock alert for {product.name} (SKU: {product.sku}). " \
                             f"Current stock: {inventory.quantity_available}, " \
                             f"Reorder level: {inventory.reorder_level}"
                    
                    alert = Alert(
                        alert_type='low_stock',
                        product_id=product.product_id,
                        message=message,
                        severity=severity
                    )
                    db.session.add(alert)
            
            db.session.commit()
            logger.info(f"Processed {len(low_stock_items)} low stock alerts")
            
        except Exception as e:
            logger.error(f"Error checking low stock alerts: {e}")
            db.session.rollback()
    
    def check_out_of_stock_alerts(self):
        """Check for out of stock conditions"""
        try:
            out_of_stock_items = db.session.query(Inventory, Product).join(
                Product, Inventory.product_id == Product.product_id
            ).filter(
                Inventory.quantity_available == 0,
                Product.is_active == True
            ).all()
            
            for inventory, product in out_of_stock_items:
                existing_alert = Alert.query.filter_by(
                    alert_type='out_of_stock',
                    product_id=product.product_id,
                    is_acknowledged=False
                ).first()
                
                if not existing_alert:
                    message = f"OUT OF STOCK: {product.name} (SKU: {product.sku}) " \
                             f"at location {inventory.location}"
                    
                    alert = Alert(
                        alert_type='out_of_stock',
                        product_id=product.product_id,
                        message=message,
                        severity=AlertSeverity.CRITICAL
                    )
                    db.session.add(alert)
            
            db.session.commit()
            logger.info(f"Processed {len(out_of_stock_items)} out of stock alerts")
            
        except Exception as e:
            logger.error(f"Error checking out of stock alerts: {e}")
            db.session.rollback()
    
    def check_high_demand_alerts(self):
        """Check for high demand patterns"""
        try:
            # Look at stock movements in the last 24 hours
            yesterday = datetime.utcnow() - timedelta(days=1)
            last_week = datetime.utcnow() - timedelta(days=7)
            
            # Get products with high outbound movements
            high_demand_query = db.session.query(
                StockMovement.product_id,
                func.sum(StockMovement.quantity).label('daily_demand')
            ).filter(
                StockMovement.movement_type == 'out',
                StockMovement.created_at >= yesterday
            ).group_by(StockMovement.product_id)
            
            for daily_movement in high_demand_query:
                product_id = daily_movement.product_id
                daily_demand = daily_movement.daily_demand
                
                # Get average demand
                avg_demand = db.session.query(
                    func.avg(func.sum(StockMovement.quantity))
                ).filter(
                    StockMovement.product_id == product_id,
                    StockMovement.movement_type == 'out',
                    StockMovement.created_at >= last_week
                ).scalar() or 0
                
                # Check if current demand is significantly higher
                if daily_demand > (avg_demand * self.alert_thresholds['high_demand']):
                    product = Product.query.get(product_id)
                    if product and product.is_active:
                        existing_alert = Alert.query.filter_by(
                            alert_type='high_demand',
                            product_id=product_id,
                            is_acknowledged=False
                        ).first()
                        
                        if not existing_alert:
                            message = f"High demand detected for {product.name} (SKU: {product.sku}). " \
                                     f"Daily demand: {daily_demand}, Average: {avg_demand:.1f}"
                            
                            alert = Alert(
                                alert_type='high_demand',
                                product_id=product_id,
                                message=message,
                                severity=AlertSeverity.HIGH
                            )
                            db.session.add(alert)
            
            db.session.commit()
            logger.info("Processed high demand alerts")
            
        except Exception as e:
            logger.error(f"Error checking high demand alerts: {e}")
            db.session.rollback()
    
    def _determine_stock_severity(self, inventory):
        """Determine alert severity based on stock level"""
        stock_ratio = inventory.quantity_available / max(inventory.reorder_level, 1)
        
        if stock_ratio <= self.alert_thresholds['critical_stock']:
            return AlertSeverity.CRITICAL
        elif stock_ratio <= self.alert_thresholds['low_stock']:
            return AlertSeverity.HIGH
        else:
            return AlertSeverity.MEDIUM
    
    def acknowledge_alert(self, alert_id, user_id):
        """Acknowledge an alert"""
        try:
            alert = Alert.query.get(alert_id)
            if alert:
                alert.is_acknowledged = True
                alert.acknowledged_at = datetime.utcnow()
                alert.acknowledged_by = user_id
                db.session.commit()
                return True
            return False
        except Exception as e:
            logger.error(f"Error acknowledging alert {alert_id}: {e}")
            db.session.rollback()
            return False
    
    def get_active_alerts(self, limit=50):
        """Get active (unacknowledged) alerts"""
        try:
            alerts = Alert.query.filter_by(is_acknowledged=False)\
                              .order_by(Alert.severity.desc(), Alert.created_at.desc())\
                              .limit(limit).all()
            return [alert.to_dict() for alert in alerts]
        except Exception as e:
            logger.error(f"Error getting active alerts: {e}")
            return []
    
    def run_all_checks(self):
        """Run all alert checks"""
        logger.info("Running automated alert checks")
        self.check_low_stock_alerts()
        self.check_out_of_stock_alerts()
        self.check_high_demand_alerts()
        logger.info("Completed automated alert checks")

# Global alert system instance
alert_system = AlertSystem()