import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Minus, Plus, ShoppingBag, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { Button } from '../components/ui/button';
import { toast } from 'sonner';

export const CartPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { cart, loading, updateCartItem, removeFromCart, clearCart } = useCart();

  const handleUpdateQuantity = async (item, newQty) => {
    try {
      await updateCartItem(item.product_id, newQty, item.size, item.color);
    } catch (error) {
      toast.error('Failed to update quantity');
    }
  };

  const handleRemove = async (item) => {
    try {
      await removeFromCart(item.product_id, item.size, item.color);
      toast.success('Item removed');
    } catch (error) {
      toast.error('Failed to remove item');
    }
  };

  const handleClearCart = async () => {
    try {
      await clearCart();
      toast.success('Cart cleared');
    } catch (error) {
      toast.error('Failed to clear cart');
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted" data-testid="cart-login-prompt">
        <div className="text-center p-8 bg-white border-4 border-black shadow-brutal max-w-md">
          <ShoppingBag className="w-16 h-16 mx-auto mb-4" />
          <h1 className="font-syne text-3xl font-extrabold tracking-tighter mb-4">LOGIN TO VIEW CART</h1>
          <p className="text-muted-foreground mb-6">Please login to view and manage your shopping cart.</p>
          <Link to="/login">
            <Button className="btn-brutal-primary px-8 py-3">LOGIN NOW</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-black border-t-primary animate-spin"></div>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted" data-testid="cart-empty">
        <div className="text-center p-8 bg-white border-4 border-black shadow-brutal max-w-md">
          <ShoppingBag className="w-16 h-16 mx-auto mb-4" />
          <h1 className="font-syne text-3xl font-extrabold tracking-tighter mb-4">YOUR CART IS EMPTY</h1>
          <p className="text-muted-foreground mb-6">Looks like you haven't added anything yet.</p>
          <Link to="/products">
            <Button className="btn-brutal-primary px-8 py-3">START SHOPPING</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white" data-testid="cart-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8 pb-4 border-b-2 border-black">
          <h1 className="font-syne text-4xl font-extrabold tracking-tighter">YOUR CART</h1>
          <Button
            variant="ghost"
            onClick={handleClearCart}
            className="text-destructive hover:text-destructive"
            data-testid="clear-cart-btn"
          >
            <Trash2 className="w-4 h-4 mr-2" /> Clear Cart
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4" data-testid="cart-items">
            {cart.items.map((item, index) => (
              <div
                key={`${item.product_id}-${item.size}-${item.color}`}
                className="flex gap-4 p-4 border-2 border-black bg-white"
                data-testid={`cart-item-${index}`}
              >
                {/* Image */}
                <Link to={`/products/${item.product_id}`} className="flex-shrink-0">
                  <div className="w-24 h-24 border-2 border-black overflow-hidden">
                    <img
                      src={item.product?.image_url}
                      alt={item.product?.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </Link>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <Link to={`/products/${item.product_id}`}>
                    <h3 className="font-syne font-bold text-lg hover:text-primary transition-colors">
                      {item.product?.name}
                    </h3>
                  </Link>
                  <div className="flex flex-wrap gap-2 mt-1 text-sm text-muted-foreground">
                    {item.size && <span>Size: {item.size}</span>}
                    {item.color && <span>• Color: {item.color}</span>}
                  </div>
                  <p className="font-bold mt-2">${item.price?.toFixed(2)}</p>
                </div>

                {/* Quantity & Actions */}
                <div className="flex flex-col items-end justify-between">
                  <button
                    onClick={() => handleRemove(item)}
                    className="p-1 text-muted-foreground hover:text-destructive transition-colors"
                    data-testid={`remove-item-${index}`}
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>

                  <div className="flex items-center gap-0">
                    <button
                      onClick={() => handleUpdateQuantity(item, item.quantity - 1)}
                      className="qty-btn w-8 h-8"
                      disabled={item.quantity <= 1}
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-10 h-8 border-y-2 border-black flex items-center justify-center font-bold text-sm">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => handleUpdateQuantity(item, item.quantity + 1)}
                      className="qty-btn w-8 h-8"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  <p className="font-bold text-lg">${item.item_total?.toFixed(2)}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 border-4 border-black p-6 bg-muted" data-testid="order-summary">
              <h2 className="font-syne text-2xl font-extrabold tracking-tighter mb-6">ORDER SUMMARY</h2>

              <div className="space-y-4 pb-4 border-b-2 border-black">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-bold">${cart.total?.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  <span className="font-bold">{cart.total >= 100 ? 'FREE' : '$10.00'}</span>
                </div>
              </div>

              <div className="flex justify-between py-4">
                <span className="font-syne font-bold text-xl">TOTAL</span>
                <span className="font-syne font-bold text-xl">
                  ${(cart.total + (cart.total >= 100 ? 0 : 10)).toFixed(2)}
                </span>
              </div>

              <Button
                onClick={() => navigate('/checkout')}
                className="btn-brutal-primary w-full py-4 text-lg flex items-center justify-center gap-2"
                data-testid="checkout-btn"
              >
                CHECKOUT <ArrowRight className="w-5 h-5" />
              </Button>

              <p className="text-center text-sm text-muted-foreground mt-4">
                Free shipping on orders over $100
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
