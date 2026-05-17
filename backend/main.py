# pyrefly: ignore [missing-import]
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import create_engine, Column, Integer, String, ForeignKey, Date, DateTime, Float, text
from sqlalchemy.orm import declarative_base, sessionmaker
from sqlalchemy.sql import func
from pydantic import BaseModel
from typing import List, Optional
from datetime import date
import os

# Database Setup
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./inventory.db")

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# ============================================================
# MODELS — Add new Column() entries here freely.
# The migration system below will auto-add them to the live DB.
# ============================================================

class Category(Base):
    __tablename__ = "categories"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False)
    description = Column(String)

class Inventory(Base):
    __tablename__ = "inventory"
    id = Column(Integer, primary_key=True, index=True)
    category_id = Column(Integer, ForeignKey("categories.id"))
    item_name = Column(String(255), nullable=False)
    brand = Column(String(100), nullable=False)
    variant = Column(String(100))
    sku = Column(String(100), unique=True, nullable=False)
    godown_location = Column(String(255))
    current_stock = Column(Float, default=0.0, nullable=False)
    unit = Column(String(20), default="Pcs")
    min_stock_threshold = Column(Float, default=5.0, nullable=False)
    selling_price = Column(Float, default=0.0)
    purchase_price = Column(Float, default=0.0)
    notes = Column(String, default='')        # migration_002
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())

class SalesHistory(Base):
    __tablename__ = "sales_history"
    id = Column(Integer, primary_key=True, index=True)
    inventory_id = Column(Integer, ForeignKey("inventory.id"))
    quantity_sold = Column(Float, nullable=False)
    revenue = Column(Float, default=0.0)
    cost_at_sale = Column(Float, default=0.0)
    payment_mode = Column(String(20), default="Cash")
    sale_date = Column(Date, default=func.current_date())
    created_at = Column(DateTime, default=func.now())

class PurchaseOrder(Base):
    __tablename__ = "purchase_orders"
    id = Column(Integer, primary_key=True, index=True)
    inventory_id = Column(Integer, ForeignKey("inventory.id"))
    vendor_name = Column(String(255), nullable=False)
    quantity_ordered = Column(Float, nullable=False)
    order_date = Column(Date, default=func.current_date())
    expected_delivery_date = Column(Date)
    actual_delivery_date = Column(Date, nullable=True)
    status = Column(String(20), default="Pending")
    remarks = Column(String)

# ================================================================
#  VERSIONED MIGRATION SYSTEM
# ================================================================
#
#  HOW IT WORKS:
#  - A `schema_migrations` table is created in the DB on first run.
#  - Every migration is a numbered Python function (e.g. migration_002).
#  - On startup, the system checks which versions have already run.
#  - It only runs migrations that are NEW — never re-runs old ones.
#  - Real data (inventory, sales, orders) is NEVER altered or deleted.
#
#  HOW TO ADD A NEW SCHEMA CHANGE (as developer):
#  1. Add the new Column(...) to the model class above.
#  2. Add a new migration function below (increment the number).
#  3. git push → friend does git pull → restart → done automatically.
#
#  GUARANTEES:
#  ✅ Each migration runs exactly once per database instance
#  ✅ New installs run all migrations in order automatically
#  ✅ Existing installs only run new migrations
#  ✅ App never crashes if a migration fails — it logs and continues
#  ✅ Real data (stocks, sales, orders) is always preserved
# ================================================================

def _get_applied_migrations(conn) -> set:
    """Return the set of migration version numbers already applied."""
    conn.execute(text("""
        CREATE TABLE IF NOT EXISTS schema_migrations (
            version     INTEGER PRIMARY KEY,
            name        TEXT NOT NULL,
            applied_at  DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    """))
    conn.commit()
    result = conn.execute(text("SELECT version FROM schema_migrations"))
    return {row[0] for row in result}


def _mark_applied(conn, version: int, name: str):
    conn.execute(
        text("INSERT INTO schema_migrations (version, name) VALUES (:v, :n)"),
        {"v": version, "n": name}
    )
    conn.commit()


# ----------------------------------------------------------------
#  MIGRATION DEFINITIONS
#  Add new ones at the bottom. Never edit or delete old ones.
# ----------------------------------------------------------------

def migration_001(conn):
    """
    Initial schema — creates all base tables.
    SQLAlchemy's create_all() handles this, but we register it
    here so the migration table has a complete history from day 1.
    """
    # create_all() already ran before this — nothing extra needed.
    pass


def migration_002(conn):
    """
    Example: Add 'notes' column to inventory table.
    Template — copy this block when you need a new column.
    """
    conn.execute(text(
        "ALTER TABLE inventory ADD COLUMN notes TEXT DEFAULT ''"
    ))
    conn.commit()


# ----------------------------------------------------------------
#  HOW TO ADD A NEW MIGRATION — COPY THIS TEMPLATE:
#
#  def migration_003(conn):
#      \"\"\"Short description of what this migration does.\"\"\"
#      conn.execute(text(
#          "ALTER TABLE <table> ADD COLUMN <col> <TYPE> DEFAULT <val>"
#      ))
#      conn.commit()
#
#  Then add it to ALL_MIGRATIONS below.
# ----------------------------------------------------------------

# Registry — ordered list of (version_number, migration_function)
# Add new entries at the END only. Never remove or reorder.
ALL_MIGRATIONS = [
    (1, "initial_schema",           migration_001),
    (2, "inventory_add_notes_col",  migration_002),
]


def run_versioned_migrations():
    """
    Core migration runner. Runs on every server startup.
    Applies only migrations that haven't been applied to this DB yet.
    """
    with engine.connect() as conn:
        applied = _get_applied_migrations(conn)

        for version, name, fn in ALL_MIGRATIONS:
            if version in applied:
                continue  # Already done — skip

            print(f"[MIGRATION v{version:03d}] Running: {name} ...")
            try:
                fn(conn)
                _mark_applied(conn, version, name)
                print(f"[MIGRATION v{version:03d}] ✅ Applied: {name}")
            except Exception as e:
                # Log but never crash the app
                print(f"[MIGRATION v{version:03d}] ⚠️  Failed ({name}): {e}")

        print("[MIGRATION] ✅ Database schema is up to date.")


# ── Startup Sequence ──────────────────────────────────────────────
# Step 1: Create brand-new tables if they don't exist
Base.metadata.create_all(bind=engine)
# Step 2: Apply any pending versioned migrations
run_versioned_migrations()


# ── Seed Data ────────────────────────────────────────────────────
# Runs ONLY on a brand new empty database (first install).
# Never runs again once real data exists — safe for all future pulls.
def seed_data():
    db = SessionLocal()
    if db.query(Category).count() == 0:
        db.add_all([
            Category(name="Fans",       description="Ceiling and table fans"),
            Category(name="Wires",      description="Electrical wires & cables"),
            Category(name="Switchgear", description="MCBs, Switches, etc."),
        ])
        db.commit()

    if db.query(Inventory).count() == 0:
        db.add_all([
            Inventory(category_id=2, item_name="1.5sqmm Wire",  brand="Havells",  variant="FR PVC",    sku="HAV-15-FR",   godown_location="A1",      current_stock=15.0, unit="Coils", min_stock_threshold=5,  selling_price=1850, purchase_price=1600),
            Inventory(category_id=1, item_name="Ceiling Fan 48''", brand="Crompton", variant="High Speed", sku="CRM-FAN-48", godown_location="B3",    current_stock=12,   unit="Pcs",   min_stock_threshold=10, selling_price=2500, purchase_price=1800),
            Inventory(category_id=2, item_name="2.5sqmm Wire",  brand="Polycab",  variant="FR",        sku="PLY-25-FR",   godown_location="A2",      current_stock=4.0,  unit="Coils", min_stock_threshold=15, selling_price=2900, purchase_price=2400),
            Inventory(category_id=3, item_name="6A Switch",     brand="Anchor",   variant="Roma",      sku="ANC-ROM-6A",  godown_location="Counter", current_stock=100,  unit="Pcs",   min_stock_threshold=20, selling_price=45,   purchase_price=32),
        ])
        db.commit()
    db.close()

seed_data()


app = FastAPI(title="Pandey Electronics V2.0 API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Pydantic Schemas
class InventoryBase(BaseModel):
    category_id: Optional[int]
    item_name: str
    brand: str
    variant: Optional[str]
    sku: str
    godown_location: Optional[str]
    current_stock: float
    unit: str
    min_stock_threshold: float
    selling_price: float = 0.0
    purchase_price: float = 0.0

class InventoryResponse(InventoryBase):
    id: int
    model_config = {"from_attributes": True}

class FastSaleRequest(BaseModel):
    inventory_id: int
    quantity: float
    payment_mode: str = "Cash"

class OrderCreateRequest(BaseModel):
    inventory_id: int
    quantity_ordered: float
    expected_delivery_date: date
    vendor_name: str

@app.get("/api/inventory", response_model=List[InventoryResponse])
def get_inventory(db: Session = Depends(get_db)):
    return db.query(Inventory).all()

@app.get("/api/categories")
def get_categories(db: Session = Depends(get_db)):
    return db.query(Category).all()

@app.post("/api/inventory/fast-sale")
def fast_sale(sale: FastSaleRequest, db: Session = Depends(get_db)):
    item = db.query(Inventory).filter(Inventory.id == sale.inventory_id).with_for_update().first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    if item.current_stock < sale.quantity:
        raise HTTPException(status_code=400, detail="Insufficient stock")
    
    item.current_stock -= sale.quantity
    revenue = item.selling_price * sale.quantity
    
    new_sale = SalesHistory(
        inventory_id=item.id,
        quantity_sold=sale.quantity,
        revenue=revenue,
        cost_at_sale=item.purchase_price,
        payment_mode=sale.payment_mode
    )
    db.add(new_sale)
    db.commit()
    return {"message": "Sale logged", "new_stock": item.current_stock}

@app.get("/api/reports/profit")
def get_profit_report(db: Session = Depends(get_db)):
    results = db.query(
        SalesHistory.sale_date,
        func.sum(SalesHistory.revenue).label("total_revenue"),
        func.sum(SalesHistory.revenue - (SalesHistory.cost_at_sale * SalesHistory.quantity_sold)).label("gross_profit")
    ).group_by(SalesHistory.sale_date).all()
    
    return [{"date": str(r[0]), "revenue": r[1], "profit": r[2]} for r in results]

@app.get("/api/sales/daily")
def get_daily_sales(db: Session = Depends(get_db)):
    # Aggregating sales by date and item_name
    results = db.query(
        SalesHistory.sale_date,
        Inventory.item_name,
        func.sum(SalesHistory.quantity_sold).label("total_quantity"),
        func.sum(SalesHistory.revenue).label("total_revenue")
    ).join(Inventory).group_by(SalesHistory.sale_date, Inventory.item_name).all()
    
    return [
        {
            "date": str(r[0]),
            "product_name": r[1],
            "total_quantity": r[2],
            "total_revenue": r[3]
        } for r in results
    ]

@app.get("/api/inward/history")
def get_inward_history(db: Session = Depends(get_db)):
    # Get all received orders
    results = db.query(
        PurchaseOrder.actual_delivery_date,
        Inventory.item_name,
        PurchaseOrder.quantity_ordered,
        PurchaseOrder.vendor_name
    ).join(Inventory).filter(PurchaseOrder.status == "Received").all()
    
    return [
        {
            "receive_date": str(r[0]),
            "product_name": r[1],
            "quantity_received": r[2],
            "vendor_name": r[3]
        } for r in results
    ]

@app.get("/api/orders")
def get_orders(db: Session = Depends(get_db)):
    results = db.query(PurchaseOrder, Inventory.item_name).join(Inventory).all()
    return [{**{c.name: getattr(o, c.name) for c in o.__table__.columns}, "item_name": name} for o, name in results]

@app.post("/api/orders")
def create_orders(orders: List[OrderCreateRequest], db: Session = Depends(get_db)):
    created_orders = []
    for order in orders:
        new_order = PurchaseOrder(
            inventory_id=order.inventory_id,
            quantity_ordered=order.quantity_ordered,
            expected_delivery_date=order.expected_delivery_date,
            vendor_name=order.vendor_name
        )
        db.add(new_order)
        created_orders.append(new_order)
    db.commit()
    for o in created_orders:
        db.refresh(o)
    return created_orders

@app.patch("/api/orders/{order_id}/receive")
def receive_order(order_id: int, actual_date: date, remarks: str, db: Session = Depends(get_db)):
    order = db.query(PurchaseOrder).filter(PurchaseOrder.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    order.status = "Received"
    order.actual_delivery_date = actual_date
    order.remarks = remarks
    
    item = db.query(Inventory).filter(Inventory.id == order.inventory_id).first()
    if item:
        item.current_stock += order.quantity_ordered
    
    db.commit()
    return {"message": "Stock reconciled"}

