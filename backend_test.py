import requests
import sys
import json
from datetime import datetime

class ECommerceAPITester:
    def __init__(self, base_url="https://styleshop-161.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.token = None
        self.admin_token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
        
        result = {
            "test": name,
            "success": success,
            "details": details,
            "timestamp": datetime.now().isoformat()
        }
        self.test_results.append(result)
        
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} - {name}")
        if details:
            print(f"    Details: {details}")

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if headers:
            test_headers.update(headers)
        
        if self.token and 'Authorization' not in test_headers:
            test_headers['Authorization'] = f'Bearer {self.token}'

        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=30)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=30)

            success = response.status_code == expected_status
            
            if success:
                try:
                    response_data = response.json() if response.content else {}
                    self.log_test(name, True, f"Status: {response.status_code}")
                    return True, response_data
                except:
                    self.log_test(name, True, f"Status: {response.status_code} (No JSON response)")
                    return True, {}
            else:
                try:
                    error_data = response.json() if response.content else {}
                    self.log_test(name, False, f"Expected {expected_status}, got {response.status_code}. Error: {error_data}")
                except:
                    self.log_test(name, False, f"Expected {expected_status}, got {response.status_code}. Response: {response.text[:200]}")
                return False, {}

        except Exception as e:
            self.log_test(name, False, f"Exception: {str(e)}")
            return False, {}

    def test_seed_data(self):
        """Test seeding initial data"""
        return self.run_test("Seed Data", "POST", "seed", 200)

    def test_get_products(self):
        """Test getting all products"""
        return self.run_test("Get All Products", "GET", "products", 200)

    def test_get_featured_products(self):
        """Test getting featured products"""
        return self.run_test("Get Featured Products", "GET", "products?featured=true", 200)

    def test_get_products_by_category(self):
        """Test filtering products by category"""
        success1, _ = self.run_test("Get Clothes Products", "GET", "products?category=clothes", 200)
        success2, _ = self.run_test("Get Jewelry Products", "GET", "products?category=jewelry", 200)
        return success1 and success2

    def test_user_registration(self):
        """Test user registration"""
        test_user_data = {
            "email": f"testuser_{datetime.now().strftime('%H%M%S')}@test.com",
            "password": "TestPass123!",
            "name": "Test User"
        }
        
        success, response = self.run_test("User Registration", "POST", "auth/register", 200, test_user_data)
        if success and 'token' in response:
            self.token = response['token']
            return True
        return False

    def test_admin_login(self):
        """Test admin login"""
        admin_data = {
            "email": "admin@shop.com",
            "password": "admin123"
        }
        
        success, response = self.run_test("Admin Login", "POST", "auth/login", 200, admin_data)
        if success and 'token' in response:
            self.admin_token = response['token']
            return True
        return False

    def test_user_login(self):
        """Test regular user login"""
        # First register a user
        test_user_data = {
            "email": f"logintest_{datetime.now().strftime('%H%M%S')}@test.com",
            "password": "TestPass123!",
            "name": "Login Test User"
        }
        
        reg_success, reg_response = self.run_test("Register for Login Test", "POST", "auth/register", 200, test_user_data)
        if not reg_success:
            return False
            
        # Then test login
        login_data = {
            "email": test_user_data["email"],
            "password": test_user_data["password"]
        }
        
        success, response = self.run_test("User Login", "POST", "auth/login", 200, login_data)
        return success and 'token' in response

    def test_get_user_profile(self):
        """Test getting current user profile"""
        if not self.token:
            self.log_test("Get User Profile", False, "No token available")
            return False
        return self.run_test("Get User Profile", "GET", "auth/me", 200)[0]

    def test_cart_operations(self):
        """Test cart functionality"""
        if not self.token:
            self.log_test("Cart Operations", False, "No token available")
            return False

        # Get products first
        success, products = self.run_test("Get Products for Cart", "GET", "products", 200)
        if not success or not products:
            return False

        product = products[0] if products else None
        if not product:
            self.log_test("Cart Operations", False, "No products available")
            return False

        # Add to cart
        cart_item = {
            "product_id": product["id"],
            "quantity": 1
        }
        
        # Add variants if available
        if product.get("variants"):
            variant = product["variants"][0]
            if variant.get("size"):
                cart_item["size"] = variant["size"]
            if variant.get("color"):
                cart_item["color"] = variant["color"]

        success1, _ = self.run_test("Add to Cart", "POST", "cart/add", 200, cart_item)
        
        # Get cart
        success2, cart = self.run_test("Get Cart", "GET", "cart", 200)
        
        # Update cart item
        if success2 and cart.get("items"):
            item = cart["items"][0]
            update_data = {"quantity": 2}
            params = f"?size={item.get('size', '')}&color={item.get('color', '')}"
            success3, _ = self.run_test("Update Cart Item", "PUT", f"cart/update/{item['product_id']}{params}", 200, update_data)
        else:
            success3 = False

        # Clear cart
        success4, _ = self.run_test("Clear Cart", "DELETE", "cart/clear", 200)

        return success1 and success2 and success3 and success4

    def test_order_operations(self):
        """Test order creation and payment"""
        if not self.token:
            self.log_test("Order Operations", False, "No token available")
            return False

        # Add item to cart first
        success, products = self.run_test("Get Products for Order", "GET", "products", 200)
        if not success or not products:
            return False

        product = products[0]
        cart_item = {
            "product_id": product["id"],
            "quantity": 1
        }
        
        if product.get("variants"):
            variant = product["variants"][0]
            if variant.get("size"):
                cart_item["size"] = variant["size"]
            if variant.get("color"):
                cart_item["color"] = variant["color"]

        success1, _ = self.run_test("Add Item for Order", "POST", "cart/add", 200, cart_item)
        if not success1:
            return False

        # Create order
        order_data = {
            "shipping_address": "123 Test Street",
            "shipping_city": "Test City",
            "shipping_zip": "12345",
            "shipping_country": "Test Country"
        }

        success2, order = self.run_test("Create Order", "POST", "orders/create", 200, order_data)
        if not success2 or not order.get("id"):
            return False

        order_id = order["id"]

        # Test payment (mock mode)
        success3, payment = self.run_test("Process Payment", "POST", f"orders/{order_id}/pay", 200)

        # Get user orders
        success4, _ = self.run_test("Get User Orders", "GET", "orders", 200)

        # Get specific order
        success5, _ = self.run_test("Get Specific Order", "GET", f"orders/{order_id}", 200)

        return success2 and success3 and success4 and success5

    def test_admin_operations(self):
        """Test admin functionality"""
        if not self.admin_token:
            self.log_test("Admin Operations", False, "No admin token available")
            return False

        # Use admin token for these tests
        old_token = self.token
        self.token = self.admin_token

        # Get admin stats
        success1, _ = self.run_test("Get Admin Stats", "GET", "admin/stats", 200)

        # Get all orders (admin)
        success2, _ = self.run_test("Get All Orders (Admin)", "GET", "admin/orders", 200)

        # Create a test product
        product_data = {
            "name": "Test Product",
            "description": "A test product for API testing",
            "price": 99.99,
            "category": "clothes",
            "image_url": "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600",
            "variants": [
                {"size": "M", "color": "Black", "stock": 10, "price_modifier": 0}
            ],
            "featured": False
        }

        success3, created_product = self.run_test("Create Product (Admin)", "POST", "admin/products", 200, product_data)
        
        product_id = None
        if success3 and created_product.get("id"):
            product_id = created_product["id"]

            # Update product
            update_data = {
                "name": "Updated Test Product",
                "price": 89.99
            }
            success4, _ = self.run_test("Update Product (Admin)", "PUT", f"admin/products/{product_id}", 200, update_data)

            # Delete product
            success5, _ = self.run_test("Delete Product (Admin)", "DELETE", f"admin/products/{product_id}", 200)
        else:
            success4 = success5 = False

        # Restore original token
        self.token = old_token

        return success1 and success2 and success3 and success4 and success5

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting E-Commerce API Tests")
        print(f"📍 Base URL: {self.base_url}")
        print("=" * 60)

        # Test sequence
        tests = [
            ("Seed Data", self.test_seed_data),
            ("Product Endpoints", self.test_get_products),
            ("Featured Products", self.test_get_featured_products),
            ("Category Filtering", self.test_get_products_by_category),
            ("User Registration", self.test_user_registration),
            ("Admin Login", self.test_admin_login),
            ("User Login", self.test_user_login),
            ("User Profile", self.test_get_user_profile),
            ("Cart Operations", self.test_cart_operations),
            ("Order Operations", self.test_order_operations),
            ("Admin Operations", self.test_admin_operations),
        ]

        for test_name, test_func in tests:
            print(f"\n📋 Running {test_name} Tests...")
            try:
                test_func()
            except Exception as e:
                self.log_test(f"{test_name} (Exception)", False, str(e))

        # Print summary
        print("\n" + "=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        print(f"Total Tests: {self.tests_run}")
        print(f"Passed: {self.tests_passed}")
        print(f"Failed: {self.tests_run - self.tests_passed}")
        print(f"Success Rate: {(self.tests_passed/self.tests_run*100):.1f}%" if self.tests_run > 0 else "0%")

        # Print failed tests
        failed_tests = [r for r in self.test_results if not r["success"]]
        if failed_tests:
            print(f"\n❌ FAILED TESTS ({len(failed_tests)}):")
            for test in failed_tests:
                print(f"  • {test['test']}: {test['details']}")

        return self.tests_passed == self.tests_run

def main():
    tester = ECommerceAPITester()
    success = tester.run_all_tests()
    
    # Save detailed results
    try:
        with open('/app/backend_test_results.json', 'w') as f:
            json.dump({
                'summary': {
                    'total_tests': tester.tests_run,
                    'passed_tests': tester.tests_passed,
                    'failed_tests': tester.tests_run - tester.tests_passed,
                    'success_rate': (tester.tests_passed/tester.tests_run*100) if tester.tests_run > 0 else 0
                },
                'test_results': tester.test_results,
                'timestamp': datetime.now().isoformat()
            }, f, indent=2)
    except Exception as e:
        print(f"Failed to save results: {e}")
    
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())