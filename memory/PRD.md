# StyleShop E-Commerce Platform - PRD

## Original Problem Statement
Build an e-commerce website for selling custom clothes and jewelry with:
- Product variants (size, color)
- Inventory management
- PayPal payment processor
- Bold and colorful design style
- Admin dashboard for products and orders management

## Architecture
- **Frontend**: React 19 with Tailwind CSS, Shadcn UI components
- **Backend**: FastAPI (Python) with JWT authentication
- **Database**: MongoDB
- **Payment**: PayPal REST SDK (currently in MOCK mode)
- **Design**: Neo-Brutalist Pop aesthetic

## User Personas
1. **Customer**: Browse products, add to cart, checkout, view order history
2. **Admin**: Manage products (CRUD), manage orders, view stats

## Core Requirements (Static)
- [x] Product catalog with categories (clothes, jewelry)
- [x] Product variants (size, color) with inventory tracking
- [x] Shopping cart functionality
- [x] User registration and authentication
- [x] Checkout flow with shipping info
- [x] PayPal payment integration (MOCK mode)
- [x] Order history for users
- [x] Admin dashboard with stats
- [x] Admin product management (add, edit, delete)
- [x] Admin order management (status updates)

## What's Been Implemented (Jan 2026)
- Full e-commerce frontend with Neo-Brutalist design
- Homepage with hero, categories, featured products
- Products page with search and category filtering
- Product detail page with variant selection
- Shopping cart with quantity management
- Checkout flow with shipping form
- User auth (login/register) with JWT
- Order creation and history viewing
- Admin dashboard with stats cards
- Admin products CRUD with variants
- Admin orders management with status updates
- PayPal payment in mock mode
- 8 sample products seeded (4 clothes, 4 jewelry)
- Demo admin account (admin@shop.com / admin123)

## Prioritized Backlog
### P0 (Critical)
- None - core functionality complete

### P1 (Important)
- Add real PayPal credentials for live payments
- Email notifications for orders
- Product image upload to cloud storage

### P2 (Nice to Have)
- Wishlist feature
- Product reviews and ratings
- Discount codes/coupons
- Inventory low stock alerts

## Next Tasks
1. Configure real PayPal sandbox/production credentials
2. Add email notifications (order confirmation, shipping updates)
3. Implement product image upload functionality
4. Add wishlist feature for logged-in users
