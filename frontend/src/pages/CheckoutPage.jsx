import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { CreditCard, MapPin, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const CheckoutPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { cart, fetchCart } = useCart();

  const [formData, setFormData] = useState({
    shipping_address: '',
    shipping_city: '',
    shipping_zip: '',
    shipping_country: '',
  });
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1: shipping, 2: payment

  if (!user) {
    navigate('/login');
    return null;
  }

  if (cart.items.length === 0) {
    navigate('/cart');
    return null;
  }

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmitShipping = (e) => {
    e.preventDefault();
    if (!formData.shipping_address || !formData.shipping_city || !formData.shipping_zip || !formData.shipping_country) {
      toast.error('Please fill in all shipping details');
      return;
    }
    setStep(2);
  };

  const handlePayment = async () => {
    try {
      setLoading(true);
      
      // Create order
      const orderResponse = await axios.post(`${API}/orders/create`, formData);
      const order = orderResponse.data;

      // Process payment (mock mode for now)
      const paymentResponse = await axios.post(`${API}/orders/${order.id}/pay`);
      
      if (paymentResponse.data.status === 'success') {
        toast.success('Payment successful!');
        await fetchCart();
        navigate(`/orders/${order.id}`);
      } else if (paymentResponse.data.approval_url) {
        // Redirect to PayPal
        window.location.href = paymentResponse.data.approval_url;
      }
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Payment failed');
    } finally {
      setLoading(false);
    }
  };

  const shippingCost = cart.total >= 100 ? 0 : 10;
  const total = cart.total + shippingCost;

  return (
    <div className="min-h-screen bg-muted" data-testid="checkout-page">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="font-syne text-4xl font-extrabold tracking-tighter mb-8">CHECKOUT</h1>

        {/* Progress Steps */}
        <div className="flex items-center gap-4 mb-8">
          <div className={`flex items-center gap-2 ${step >= 1 ? 'text-black' : 'text-muted-foreground'}`}>
            <div className={`w-8 h-8 border-2 border-black flex items-center justify-center font-bold ${step >= 1 ? 'bg-black text-white' : ''}`}>
              1
            </div>
            <span className="font-bold uppercase tracking-widest text-sm">Shipping</span>
          </div>
          <div className="flex-1 h-0.5 bg-black"></div>
          <div className={`flex items-center gap-2 ${step >= 2 ? 'text-black' : 'text-muted-foreground'}`}>
            <div className={`w-8 h-8 border-2 border-black flex items-center justify-center font-bold ${step >= 2 ? 'bg-black text-white' : ''}`}>
              2
            </div>
            <span className="font-bold uppercase tracking-widest text-sm">Payment</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form Section */}
          <div className="lg:col-span-2">
            {step === 1 && (
              <form onSubmit={handleSubmitShipping} className="bg-white border-4 border-black p-6" data-testid="shipping-form">
                <div className="flex items-center gap-2 mb-6">
                  <MapPin className="w-6 h-6" />
                  <h2 className="font-syne text-2xl font-extrabold tracking-tighter">SHIPPING ADDRESS</h2>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label htmlFor="shipping_address" className="font-bold uppercase tracking-widest text-sm">
                      Street Address
                    </Label>
                    <Input
                      id="shipping_address"
                      name="shipping_address"
                      value={formData.shipping_address}
                      onChange={handleInputChange}
                      className="input-brutal mt-2"
                      placeholder="123 Main Street"
                      required
                      data-testid="shipping-address-input"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="shipping_city" className="font-bold uppercase tracking-widest text-sm">
                        City
                      </Label>
                      <Input
                        id="shipping_city"
                        name="shipping_city"
                        value={formData.shipping_city}
                        onChange={handleInputChange}
                        className="input-brutal mt-2"
                        placeholder="New York"
                        required
                        data-testid="shipping-city-input"
                      />
                    </div>
                    <div>
                      <Label htmlFor="shipping_zip" className="font-bold uppercase tracking-widest text-sm">
                        ZIP Code
                      </Label>
                      <Input
                        id="shipping_zip"
                        name="shipping_zip"
                        value={formData.shipping_zip}
                        onChange={handleInputChange}
                        className="input-brutal mt-2"
                        placeholder="10001"
                        required
                        data-testid="shipping-zip-input"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="shipping_country" className="font-bold uppercase tracking-widest text-sm">
                      Country
                    </Label>
                    <Input
                      id="shipping_country"
                      name="shipping_country"
                      value={formData.shipping_country}
                      onChange={handleInputChange}
                      className="input-brutal mt-2"
                      placeholder="United States"
                      required
                      data-testid="shipping-country-input"
                    />
                  </div>
                </div>

                <Button type="submit" className="btn-brutal-primary w-full mt-6 py-4" data-testid="continue-to-payment-btn">
                  CONTINUE TO PAYMENT
                </Button>
              </form>
            )}

            {step === 2 && (
              <div className="bg-white border-4 border-black p-6" data-testid="payment-section">
                <div className="flex items-center gap-2 mb-6">
                  <CreditCard className="w-6 h-6" />
                  <h2 className="font-syne text-2xl font-extrabold tracking-tighter">PAYMENT</h2>
                </div>

                {/* Shipping Summary */}
                <div className="p-4 bg-muted border-2 border-black mb-6">
                  <h3 className="font-bold uppercase tracking-widest text-sm mb-2">Shipping To:</h3>
                  <p>{formData.shipping_address}</p>
                  <p>{formData.shipping_city}, {formData.shipping_zip}</p>
                  <p>{formData.shipping_country}</p>
                  <button
                    onClick={() => setStep(1)}
                    className="text-primary font-bold text-sm mt-2 hover:underline"
                  >
                    Edit Address
                  </button>
                </div>

                {/* PayPal Button */}
                <div className="space-y-4">
                  <p className="text-muted-foreground text-center">
                    Complete your purchase securely with PayPal
                  </p>
                  
                  <Button
                    onClick={handlePayment}
                    disabled={loading}
                    className="btn-brutal bg-[#0070ba] text-white border-[#003087] w-full py-4 text-lg flex items-center justify-center gap-2 hover:bg-[#003087]"
                    data-testid="pay-with-paypal-btn"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" /> Processing...
                      </>
                    ) : (
                      'PAY WITH PAYPAL'
                    )}
                  </Button>

                  <p className="text-xs text-center text-muted-foreground">
                    By completing this purchase, you agree to our terms of service.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 bg-white border-4 border-black p-6" data-testid="checkout-summary">
              <h2 className="font-syne text-xl font-extrabold tracking-tighter mb-4">ORDER SUMMARY</h2>

              {/* Items */}
              <div className="space-y-3 pb-4 border-b-2 border-black max-h-48 overflow-y-auto">
                {cart.items.map((item, index) => (
                  <div key={index} className="flex justify-between text-sm">
                    <div className="flex-1">
                      <p className="font-bold line-clamp-1">{item.product?.name}</p>
                      <p className="text-muted-foreground text-xs">
                        {item.size && `${item.size}`} {item.color && `• ${item.color}`} × {item.quantity}
                      </p>
                    </div>
                    <span className="font-bold">${item.item_total?.toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-2 py-4 border-b-2 border-black">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-bold">${cart.total?.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  <span className="font-bold">{shippingCost === 0 ? 'FREE' : `$${shippingCost.toFixed(2)}`}</span>
                </div>
              </div>

              <div className="flex justify-between py-4">
                <span className="font-syne font-bold text-xl">TOTAL</span>
                <span className="font-syne font-bold text-xl">${total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
