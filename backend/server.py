from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone
from passlib.context import CryptContext
from jose import jwt, JWTError
import paypalrestsdk

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Configuration
SECRET_KEY = os.environ.get('JWT_SECRET', 'your-secret-key-change-in-production')
ALGORITHM = "HS256"

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# PayPal Configuration
PAYPAL_CLIENT_ID = os.environ.get('PAYPAL_CLIENT_ID', '')
PAYPAL_SECRET = os.environ.get('PAYPAL_SECRET', '')
PAYPAL_MODE = os.environ.get('PAYPAL_MODE', 'sandbox')

if PAYPAL_CLIENT_ID and PAYPAL_SECRET:
    paypalrestsdk.configure({
        "mode": PAYPAL_MODE,
        "client_id": PAYPAL_CLIENT_ID,
        "client_secret": PAYPAL_SECRET
    })

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")
security = HTTPBearer()

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# ==================== MODELS ====================

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    is_admin: bool = False

class ProductVariant(BaseModel):
    size: Optional[str] = None
    color: Optional[str] = None
    stock: int = 0
    price_modifier: float = 0.0

class ProductCreate(BaseModel):
    name: str
    description: str
    price: float
    category: str  # 'clothes' or 'jewelry'
    image_url: str
    variants: List[ProductVariant] = []
    featured: bool = False

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    category: Optional[str] = None
    image_url: Optional[str] = None
    variants: Optional[List[ProductVariant]] = None
    featured: Optional[bool] = None

class ProductResponse(BaseModel):
    id: str
    name: str
    description: str
    price: float
    category: str
    image_url: str
    variants: List[ProductVariant]
    featured: bool
    created_at: str

class CartItem(BaseModel):
    product_id: str
    quantity: int
    size: Optional[str] = None
    color: Optional[str] = None

class CartItemUpdate(BaseModel):
    quantity: int

class OrderCreate(BaseModel):
    shipping_address: str
    shipping_city: str
    shipping_zip: str
    shipping_country: str

class OrderResponse(BaseModel):
    id: str
    user_id: str
    items: List[dict]
    total: float
    status: str
    shipping_address: str
    shipping_city: str
    shipping_zip: str
    shipping_country: str
    payment_id: Optional[str] = None
    created_at: str

# ==================== HELPERS ====================

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_token(user_id: str, is_admin: bool = False) -> str:
    payload = {
        "sub": user_id,
        "is_admin": is_admin,
        "exp": datetime.now(timezone.utc).timestamp() + 86400 * 7  # 7 days
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("sub")
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        user = await db.users.find_one({"id": user_id}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_admin_user(current_user: dict = Depends(get_current_user)):
    if not current_user.get("is_admin"):
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user

# ==================== AUTH ROUTES ====================

@api_router.post("/auth/register", response_model=dict)
async def register(user: UserCreate):
    existing = await db.users.find_one({"email": user.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_doc = {
        "id": str(uuid.uuid4()),
        "email": user.email,
        "name": user.name,
        "password_hash": hash_password(user.password),
        "is_admin": False,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.users.insert_one(user_doc)
    token = create_token(user_doc["id"])
    return {
        "token": token,
        "user": {"id": user_doc["id"], "email": user_doc["email"], "name": user_doc["name"], "is_admin": False}
    }

@api_router.post("/auth/login", response_model=dict)
async def login(user: UserLogin):
    db_user = await db.users.find_one({"email": user.email}, {"_id": 0})
    if not db_user or not verify_password(user.password, db_user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_token(db_user["id"], db_user.get("is_admin", False))
    return {
        "token": token,
        "user": {"id": db_user["id"], "email": db_user["email"], "name": db_user["name"], "is_admin": db_user.get("is_admin", False)}
    }

@api_router.get("/auth/me", response_model=UserResponse)
async def get_me(current_user: dict = Depends(get_current_user)):
    return UserResponse(
        id=current_user["id"],
        email=current_user["email"],
        name=current_user["name"],
        is_admin=current_user.get("is_admin", False)
    )

# ==================== PRODUCT ROUTES ====================

@api_router.get("/products", response_model=List[ProductResponse])
async def get_products(category: Optional[str] = None, featured: Optional[bool] = None, search: Optional[str] = None):
    query = {}
    if category:
        query["category"] = category
    if featured is not None:
        query["featured"] = featured
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"description": {"$regex": search, "$options": "i"}}
        ]
    
    products = await db.products.find(query, {"_id": 0}).to_list(100)
    return [ProductResponse(**p) for p in products]

@api_router.get("/products/{product_id}", response_model=ProductResponse)
async def get_product(product_id: str):
    product = await db.products.find_one({"id": product_id}, {"_id": 0})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return ProductResponse(**product)

@api_router.post("/admin/products", response_model=ProductResponse)
async def create_product(product: ProductCreate, admin: dict = Depends(get_admin_user)):
    product_doc = {
        "id": str(uuid.uuid4()),
        **product.model_dump(),
        "variants": [v.model_dump() for v in product.variants],
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.products.insert_one(product_doc)
    return ProductResponse(**product_doc)

@api_router.put("/admin/products/{product_id}", response_model=ProductResponse)
async def update_product(product_id: str, product: ProductUpdate, admin: dict = Depends(get_admin_user)):
    update_data = {k: v for k, v in product.model_dump().items() if v is not None}
    if "variants" in update_data:
        update_data["variants"] = [v.model_dump() if isinstance(v, ProductVariant) else v for v in update_data["variants"]]
    
    result = await db.products.update_one({"id": product_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    
    updated = await db.products.find_one({"id": product_id}, {"_id": 0})
    return ProductResponse(**updated)

@api_router.delete("/admin/products/{product_id}")
async def delete_product(product_id: str, admin: dict = Depends(get_admin_user)):
    result = await db.products.delete_one({"id": product_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    return {"message": "Product deleted"}

# ==================== CART ROUTES ====================

@api_router.get("/cart")
async def get_cart(current_user: dict = Depends(get_current_user)):
    cart = await db.carts.find_one({"user_id": current_user["id"]}, {"_id": 0})
    if not cart:
        return {"items": [], "total": 0}
    
    # Populate product details
    items_with_details = []
    total = 0
    for item in cart.get("items", []):
        product = await db.products.find_one({"id": item["product_id"]}, {"_id": 0})
        if product:
            price = product["price"]
            # Find variant price modifier
            for variant in product.get("variants", []):
                if variant.get("size") == item.get("size") and variant.get("color") == item.get("color"):
                    price += variant.get("price_modifier", 0)
                    break
            item_total = price * item["quantity"]
            total += item_total
            items_with_details.append({
                **item,
                "product": product,
                "price": price,
                "item_total": item_total
            })
    
    return {"items": items_with_details, "total": total}

@api_router.post("/cart/add")
async def add_to_cart(item: CartItem, current_user: dict = Depends(get_current_user)):
    # Verify product exists and has stock
    product = await db.products.find_one({"id": item.product_id}, {"_id": 0})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    # Check variant stock
    variant_found = False
    for variant in product.get("variants", []):
        if variant.get("size") == item.size and variant.get("color") == item.color:
            variant_found = True
            if variant.get("stock", 0) < item.quantity:
                raise HTTPException(status_code=400, detail="Not enough stock")
            break
    
    if not variant_found and product.get("variants"):
        raise HTTPException(status_code=400, detail="Invalid variant")
    
    cart = await db.carts.find_one({"user_id": current_user["id"]})
    
    if not cart:
        cart_doc = {
            "id": str(uuid.uuid4()),
            "user_id": current_user["id"],
            "items": [item.model_dump()],
            "updated_at": datetime.now(timezone.utc).isoformat()
        }
        await db.carts.insert_one(cart_doc)
    else:
        # Check if item already exists
        existing_item_idx = None
        for idx, cart_item in enumerate(cart.get("items", [])):
            if (cart_item["product_id"] == item.product_id and 
                cart_item.get("size") == item.size and 
                cart_item.get("color") == item.color):
                existing_item_idx = idx
                break
        
        if existing_item_idx is not None:
            cart["items"][existing_item_idx]["quantity"] += item.quantity
            await db.carts.update_one(
                {"user_id": current_user["id"]},
                {"$set": {"items": cart["items"], "updated_at": datetime.now(timezone.utc).isoformat()}}
            )
        else:
            await db.carts.update_one(
                {"user_id": current_user["id"]},
                {"$push": {"items": item.model_dump()}, "$set": {"updated_at": datetime.now(timezone.utc).isoformat()}}
            )
    
    return {"message": "Item added to cart"}

@api_router.put("/cart/update/{product_id}")
async def update_cart_item(product_id: str, update: CartItemUpdate, size: Optional[str] = None, color: Optional[str] = None, current_user: dict = Depends(get_current_user)):
    cart = await db.carts.find_one({"user_id": current_user["id"]})
    if not cart:
        raise HTTPException(status_code=404, detail="Cart not found")
    
    updated = False
    for idx, item in enumerate(cart.get("items", [])):
        if item["product_id"] == product_id and item.get("size") == size and item.get("color") == color:
            if update.quantity <= 0:
                cart["items"].pop(idx)
            else:
                cart["items"][idx]["quantity"] = update.quantity
            updated = True
            break
    
    if not updated:
        raise HTTPException(status_code=404, detail="Item not found in cart")
    
    await db.carts.update_one(
        {"user_id": current_user["id"]},
        {"$set": {"items": cart["items"], "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    return {"message": "Cart updated"}

@api_router.delete("/cart/remove/{product_id}")
async def remove_from_cart(product_id: str, size: Optional[str] = None, color: Optional[str] = None, current_user: dict = Depends(get_current_user)):
    cart = await db.carts.find_one({"user_id": current_user["id"]})
    if not cart:
        raise HTTPException(status_code=404, detail="Cart not found")
    
    cart["items"] = [item for item in cart.get("items", []) 
                     if not (item["product_id"] == product_id and item.get("size") == size and item.get("color") == color)]
    
    await db.carts.update_one(
        {"user_id": current_user["id"]},
        {"$set": {"items": cart["items"], "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    return {"message": "Item removed"}

@api_router.delete("/cart/clear")
async def clear_cart(current_user: dict = Depends(get_current_user)):
    await db.carts.update_one(
        {"user_id": current_user["id"]},
        {"$set": {"items": [], "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    return {"message": "Cart cleared"}

# ==================== ORDER ROUTES ====================

@api_router.post("/orders/create", response_model=OrderResponse)
async def create_order(order_data: OrderCreate, current_user: dict = Depends(get_current_user)):
    cart = await db.carts.find_one({"user_id": current_user["id"]}, {"_id": 0})
    if not cart or not cart.get("items"):
        raise HTTPException(status_code=400, detail="Cart is empty")
    
    # Calculate total and prepare items
    items = []
    total = 0
    for item in cart["items"]:
        product = await db.products.find_one({"id": item["product_id"]}, {"_id": 0})
        if product:
            price = product["price"]
            for variant in product.get("variants", []):
                if variant.get("size") == item.get("size") and variant.get("color") == item.get("color"):
                    price += variant.get("price_modifier", 0)
                    break
            item_total = price * item["quantity"]
            total += item_total
            items.append({
                "product_id": item["product_id"],
                "product_name": product["name"],
                "quantity": item["quantity"],
                "size": item.get("size"),
                "color": item.get("color"),
                "price": price,
                "item_total": item_total
            })
    
    order_doc = {
        "id": str(uuid.uuid4()),
        "user_id": current_user["id"],
        "items": items,
        "total": total,
        "status": "pending",
        "shipping_address": order_data.shipping_address,
        "shipping_city": order_data.shipping_city,
        "shipping_zip": order_data.shipping_zip,
        "shipping_country": order_data.shipping_country,
        "payment_id": None,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.orders.insert_one(order_doc)
    return OrderResponse(**order_doc)

@api_router.post("/orders/{order_id}/pay")
async def create_paypal_payment(order_id: str, current_user: dict = Depends(get_current_user)):
    order = await db.orders.find_one({"id": order_id, "user_id": current_user["id"]}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    if order["status"] != "pending":
        raise HTTPException(status_code=400, detail="Order already processed")
    
    if not PAYPAL_CLIENT_ID or not PAYPAL_SECRET:
        # Mock payment for testing without PayPal credentials
        await db.orders.update_one(
            {"id": order_id},
            {"$set": {"status": "paid", "payment_id": f"MOCK-{uuid.uuid4()}"}}
        )
        # Clear cart
        await db.carts.update_one({"user_id": current_user["id"]}, {"$set": {"items": []}})
        # Update inventory
        for item in order["items"]:
            await db.products.update_one(
                {"id": item["product_id"], "variants.size": item.get("size"), "variants.color": item.get("color")},
                {"$inc": {"variants.$.stock": -item["quantity"]}}
            )
        return {"status": "success", "message": "Payment completed (mock mode)", "order_id": order_id}
    
    payment = paypalrestsdk.Payment({
        "intent": "sale",
        "payer": {"payment_method": "paypal"},
        "redirect_urls": {
            "return_url": f"{os.environ.get('FRONTEND_URL', 'http://localhost:3000')}/checkout/success?order_id={order_id}",
            "cancel_url": f"{os.environ.get('FRONTEND_URL', 'http://localhost:3000')}/checkout/cancel"
        },
        "transactions": [{
            "amount": {
                "total": f"{order['total']:.2f}",
                "currency": "USD"
            },
            "description": f"Order {order_id}"
        }]
    })
    
    if payment.create():
        approval_url = next((link.href for link in payment.links if link.rel == "approval_url"), None)
        await db.orders.update_one({"id": order_id}, {"$set": {"payment_id": payment.id}})
        return {"approval_url": approval_url, "payment_id": payment.id}
    else:
        raise HTTPException(status_code=500, detail=payment.error)

@api_router.post("/orders/{order_id}/execute")
async def execute_paypal_payment(order_id: str, payer_id: str, current_user: dict = Depends(get_current_user)):
    order = await db.orders.find_one({"id": order_id, "user_id": current_user["id"]}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    if not order.get("payment_id"):
        raise HTTPException(status_code=400, detail="No payment initiated")
    
    payment = paypalrestsdk.Payment.find(order["payment_id"])
    if payment.execute({"payer_id": payer_id}):
        await db.orders.update_one({"id": order_id}, {"$set": {"status": "paid"}})
        # Clear cart
        await db.carts.update_one({"user_id": current_user["id"]}, {"$set": {"items": []}})
        # Update inventory
        for item in order["items"]:
            await db.products.update_one(
                {"id": item["product_id"], "variants.size": item.get("size"), "variants.color": item.get("color")},
                {"$inc": {"variants.$.stock": -item["quantity"]}}
            )
        return {"status": "success", "message": "Payment completed"}
    else:
        raise HTTPException(status_code=500, detail=payment.error)

@api_router.get("/orders", response_model=List[OrderResponse])
async def get_user_orders(current_user: dict = Depends(get_current_user)):
    orders = await db.orders.find({"user_id": current_user["id"]}, {"_id": 0}).sort("created_at", -1).to_list(100)
    return [OrderResponse(**o) for o in orders]

@api_router.get("/orders/{order_id}", response_model=OrderResponse)
async def get_order(order_id: str, current_user: dict = Depends(get_current_user)):
    order = await db.orders.find_one({"id": order_id, "user_id": current_user["id"]}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return OrderResponse(**order)

# ==================== ADMIN ORDER ROUTES ====================

@api_router.get("/admin/orders", response_model=List[OrderResponse])
async def get_all_orders(status: Optional[str] = None, admin: dict = Depends(get_admin_user)):
    query = {}
    if status:
        query["status"] = status
    orders = await db.orders.find(query, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return [OrderResponse(**o) for o in orders]

@api_router.put("/admin/orders/{order_id}/status")
async def update_order_status(order_id: str, status: str, admin: dict = Depends(get_admin_user)):
    valid_statuses = ["pending", "paid", "processing", "shipped", "delivered", "cancelled"]
    if status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of: {valid_statuses}")
    
    result = await db.orders.update_one({"id": order_id}, {"$set": {"status": status}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Order not found")
    return {"message": "Order status updated"}

# ==================== ADMIN DASHBOARD STATS ====================

@api_router.get("/admin/stats")
async def get_admin_stats(admin: dict = Depends(get_admin_user)):
    total_products = await db.products.count_documents({})
    total_orders = await db.orders.count_documents({})
    pending_orders = await db.orders.count_documents({"status": "pending"})
    
    # Calculate total revenue from paid orders
    paid_orders = await db.orders.find({"status": {"$in": ["paid", "processing", "shipped", "delivered"]}}, {"_id": 0, "total": 1}).to_list(1000)
    total_revenue = sum(o.get("total", 0) for o in paid_orders)
    
    return {
        "total_products": total_products,
        "total_orders": total_orders,
        "pending_orders": pending_orders,
        "total_revenue": total_revenue
    }

# ==================== SEED DATA ====================

@api_router.post("/seed")
async def seed_data():
    # Check if already seeded
    existing = await db.products.count_documents({})
    if existing > 0:
        return {"message": "Data already seeded"}
    
    # Create admin user
    admin_doc = {
        "id": str(uuid.uuid4()),
        "email": "admin@shop.com",
        "name": "Admin",
        "password_hash": hash_password("admin123"),
        "is_admin": True,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.users.insert_one(admin_doc)
    
    # Sample products
    products = [
        {
            "id": str(uuid.uuid4()),
            "name": "Neon Dreams Hoodie",
            "description": "Bold oversized hoodie with neon accents. Perfect for making a statement.",
            "price": 89.99,
            "category": "clothes",
            "image_url": "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600",
            "variants": [
                {"size": "S", "color": "Black", "stock": 10, "price_modifier": 0},
                {"size": "M", "color": "Black", "stock": 15, "price_modifier": 0},
                {"size": "L", "color": "Black", "stock": 12, "price_modifier": 0},
                {"size": "S", "color": "Pink", "stock": 8, "price_modifier": 5},
                {"size": "M", "color": "Pink", "stock": 10, "price_modifier": 5},
                {"size": "L", "color": "Pink", "stock": 7, "price_modifier": 5},
            ],
            "featured": True,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Cyber Punk Jacket",
            "description": "Futuristic leather jacket with LED trim details. Stand out in any crowd.",
            "price": 199.99,
            "category": "clothes",
            "image_url": "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600",
            "variants": [
                {"size": "S", "color": "Black", "stock": 5, "price_modifier": 0},
                {"size": "M", "color": "Black", "stock": 8, "price_modifier": 0},
                {"size": "L", "color": "Black", "stock": 6, "price_modifier": 0},
            ],
            "featured": True,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Abstract Art Tee",
            "description": "Premium cotton tee with exclusive abstract print. Comfort meets art.",
            "price": 49.99,
            "category": "clothes",
            "image_url": "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600",
            "variants": [
                {"size": "S", "color": "White", "stock": 20, "price_modifier": 0},
                {"size": "M", "color": "White", "stock": 25, "price_modifier": 0},
                {"size": "L", "color": "White", "stock": 18, "price_modifier": 0},
                {"size": "XL", "color": "White", "stock": 10, "price_modifier": 0},
            ],
            "featured": False,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Streetwear Cargo Pants",
            "description": "Relaxed fit cargo pants with multiple pockets. Urban style essential.",
            "price": 79.99,
            "category": "clothes",
            "image_url": "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600",
            "variants": [
                {"size": "S", "color": "Olive", "stock": 12, "price_modifier": 0},
                {"size": "M", "color": "Olive", "stock": 15, "price_modifier": 0},
                {"size": "L", "color": "Olive", "stock": 10, "price_modifier": 0},
                {"size": "S", "color": "Black", "stock": 14, "price_modifier": 0},
                {"size": "M", "color": "Black", "stock": 18, "price_modifier": 0},
                {"size": "L", "color": "Black", "stock": 12, "price_modifier": 0},
            ],
            "featured": False,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Geometric Gold Ring",
            "description": "Handcrafted geometric ring in 18k gold plating. Minimalist luxury.",
            "price": 129.99,
            "category": "jewelry",
            "image_url": "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600",
            "variants": [
                {"size": "6", "color": "Gold", "stock": 8, "price_modifier": 0},
                {"size": "7", "color": "Gold", "stock": 10, "price_modifier": 0},
                {"size": "8", "color": "Gold", "stock": 7, "price_modifier": 0},
                {"size": "6", "color": "Rose Gold", "stock": 6, "price_modifier": 10},
                {"size": "7", "color": "Rose Gold", "stock": 8, "price_modifier": 10},
                {"size": "8", "color": "Rose Gold", "stock": 5, "price_modifier": 10},
            ],
            "featured": True,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Chain Link Necklace",
            "description": "Bold chunky chain necklace. Statement piece for any outfit.",
            "price": 89.99,
            "category": "jewelry",
            "image_url": "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600",
            "variants": [
                {"size": "16inch", "color": "Silver", "stock": 15, "price_modifier": 0},
                {"size": "18inch", "color": "Silver", "stock": 12, "price_modifier": 5},
                {"size": "16inch", "color": "Gold", "stock": 10, "price_modifier": 15},
                {"size": "18inch", "color": "Gold", "stock": 8, "price_modifier": 20},
            ],
            "featured": True,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Crystal Drop Earrings",
            "description": "Elegant crystal drop earrings. Sparkle at every angle.",
            "price": 69.99,
            "category": "jewelry",
            "image_url": "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600",
            "variants": [
                {"size": "Standard", "color": "Clear", "stock": 20, "price_modifier": 0},
                {"size": "Standard", "color": "Blue", "stock": 15, "price_modifier": 5},
                {"size": "Standard", "color": "Pink", "stock": 12, "price_modifier": 5},
            ],
            "featured": False,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Layered Bracelet Set",
            "description": "Set of 3 stackable bracelets. Mix and match your style.",
            "price": 59.99,
            "category": "jewelry",
            "image_url": "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=600",
            "variants": [
                {"size": "S/M", "color": "Gold", "stock": 18, "price_modifier": 0},
                {"size": "M/L", "color": "Gold", "stock": 15, "price_modifier": 0},
                {"size": "S/M", "color": "Silver", "stock": 20, "price_modifier": 0},
                {"size": "M/L", "color": "Silver", "stock": 16, "price_modifier": 0},
            ],
            "featured": False,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
    ]
    
    await db.products.insert_many(products)
    return {"message": "Data seeded successfully", "products_created": len(products)}

# Include router and middleware
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
