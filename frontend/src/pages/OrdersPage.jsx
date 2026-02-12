import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Package, ArrowLeft, Clock, CheckCircle, Truck, MapPin } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const statusConfig = {
  pending: { icon: Clock, color: 'bg-yellow-400 text-black', label: 'Pending' },
  paid: { icon: CheckCircle, color: 'bg-green-400 text-black', label: 'Paid' },
  processing: { icon: Package, color: 'bg-blue-400 text-black', label: 'Processing' },
  shipped: { icon: Truck, color: 'bg-purple-400 text-white', label: 'Shipped' },
  delivered: { icon: CheckCircle, color: 'bg-accent text-black', label: 'Delivered' },
  cancelled: { icon: Clock, color: 'bg-red-500 text-white', label: 'Cancelled' },
};

export const OrdersPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    const fetchOrders = async () => {
      try {
        const response = await axios.get(`${API}/orders`);
        setOrders(response.data);
      } catch (error) {
        console.error('Failed to fetch orders:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [user, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-black border-t-primary animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white" data-testid="orders-page">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="font-syne text-4xl font-extrabold tracking-tighter mb-8">MY ORDERS</h1>

        {orders.length === 0 ? (
          <div className="text-center py-20 bg-muted border-4 border-black">
            <Package className="w-16 h-16 mx-auto mb-4" />
            <h2 className="font-syne text-2xl font-bold mb-4">No orders yet</h2>
            <p className="text-muted-foreground mb-6">Start shopping to see your orders here.</p>
            <Link to="/products">
              <Button className="btn-brutal-primary">START SHOPPING</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4" data-testid="orders-list">
            {orders.map((order) => {
              const status = statusConfig[order.status] || statusConfig.pending;
              const StatusIcon = status.icon;

              return (
                <Link
                  key={order.id}
                  to={`/orders/${order.id}`}
                  className="block border-2 border-black p-4 hover:shadow-brutal transition-shadow bg-white"
                  data-testid={`order-${order.id}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="font-bold text-sm text-muted-foreground">
                        ORDER #{order.id.slice(0, 8).toUpperCase()}
                      </p>
                      <p className="font-syne font-bold text-xl">${order.total.toFixed(2)}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(order.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`badge-brutal ${status.color} flex items-center gap-1`}>
                        <StatusIcon className="w-4 h-4" />
                        {status.label.toUpperCase()}
                      </span>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-black/10">
                    <p className="text-sm text-muted-foreground">
                      {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export const OrderDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    const fetchOrder = async () => {
      try {
        const response = await axios.get(`${API}/orders/${id}`);
        setOrder(response.data);
      } catch (error) {
        console.error('Failed to fetch order:', error);
        navigate('/orders');
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id, user, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-black border-t-primary animate-spin"></div>
      </div>
    );
  }

  if (!order) return null;

  const status = statusConfig[order.status] || statusConfig.pending;
  const StatusIcon = status.icon;

  return (
    <div className="min-h-screen bg-white" data-testid="order-detail-page">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <button
          onClick={() => navigate('/orders')}
          className="flex items-center gap-2 mb-8 nav-link"
          data-testid="back-to-orders"
        >
          <ArrowLeft className="w-4 h-4" /> BACK TO ORDERS
        </button>

        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
          <div>
            <p className="text-muted-foreground font-bold text-sm">
              ORDER #{order.id.slice(0, 8).toUpperCase()}
            </p>
            <h1 className="font-syne text-3xl font-extrabold tracking-tighter">
              ${order.total.toFixed(2)}
            </h1>
            <p className="text-muted-foreground">
              Placed on {new Date(order.created_at).toLocaleDateString()}
            </p>
          </div>
          <span className={`badge-brutal ${status.color} flex items-center gap-1 text-lg px-4 py-2`}>
            <StatusIcon className="w-5 h-5" />
            {status.label.toUpperCase()}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Order Items */}
          <div className="border-4 border-black p-6">
            <h2 className="font-syne text-xl font-extrabold tracking-tighter mb-4">ORDER ITEMS</h2>
            <div className="space-y-4">
              {order.items.map((item, index) => (
                <div key={index} className="flex justify-between items-start pb-4 border-b border-black/10 last:border-0">
                  <div>
                    <p className="font-bold">{item.product_name}</p>
                    <p className="text-sm text-muted-foreground">
                      {item.size && `Size: ${item.size}`} {item.color && `• Color: ${item.color}`}
                    </p>
                    <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                  </div>
                  <p className="font-bold">${item.item_total.toFixed(2)}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Shipping Info */}
          <div className="border-4 border-black p-6">
            <div className="flex items-center gap-2 mb-4">
              <MapPin className="w-5 h-5" />
              <h2 className="font-syne text-xl font-extrabold tracking-tighter">SHIPPING ADDRESS</h2>
            </div>
            <div className="text-muted-foreground">
              <p>{order.shipping_address}</p>
              <p>{order.shipping_city}, {order.shipping_zip}</p>
              <p>{order.shipping_country}</p>
            </div>

            {order.payment_id && (
              <div className="mt-6 pt-6 border-t border-black/10">
                <p className="text-sm text-muted-foreground">
                  Payment ID: {order.payment_id.slice(0, 20)}...
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Continue Shopping */}
        <div className="mt-8 text-center">
          <Link to="/products">
            <Button className="btn-brutal-secondary">CONTINUE SHOPPING</Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
