import React, { useState, useEffect } from 'react';
import { Link, useNavigate, Outlet, useLocation } from 'react-router-dom';
import axios from 'axios';
import { 
  LayoutDashboard, Package, ShoppingCart, LogOut, Menu, X, 
  Plus, Edit2, Trash2, Eye, DollarSign, TrendingUp, AlertCircle,
  ChevronLeft, ChevronRight, Search
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../components/ui/dialog';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

// Admin Layout Component
export const AdminLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
    } else if (!user.is_admin) {
      navigate('/');
      toast.error('Admin access required');
    }
  }, [user, navigate]);

  if (!user?.is_admin) return null;

  const navItems = [
    { path: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/admin/products', icon: Package, label: 'Products' },
    { path: '/admin/orders', icon: ShoppingCart, label: 'Orders' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-muted flex" data-testid="admin-layout">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-black text-white transform transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-white/10">
            <Link to="/" className="font-syne text-2xl font-extrabold tracking-tighter">
              STYLE<span className="text-primary">SHOP</span>
            </Link>
            <p className="text-white/50 text-sm mt-1">Admin Panel</p>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 font-bold uppercase tracking-widest text-sm transition-colors ${
                    isActive ? 'bg-primary text-white' : 'hover:bg-white/10'
                  }`}
                  data-testid={`admin-nav-${item.label.toLowerCase()}`}
                >
                  <item.icon className="w-5 h-5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* User Info & Logout */}
          <div className="p-4 border-t border-white/10">
            <p className="text-sm text-white/50 mb-2">{user.email}</p>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-white/70 hover:text-white transition-colors font-bold uppercase tracking-widest text-sm"
              data-testid="admin-logout"
            >
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 lg:ml-64">
        {/* Top Bar */}
        <header className="sticky top-0 z-40 bg-white border-b-2 border-black px-4 py-3 flex items-center justify-between lg:justify-end">
          <button
            className="lg:hidden p-2"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            data-testid="admin-sidebar-toggle"
          >
            {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
          <Link to="/" className="nav-link text-sm">
            VIEW STORE
          </Link>
        </header>

        {/* Page Content */}
        <main className="p-4 lg:p-8">
          <Outlet />
        </main>
      </div>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};

// Admin Dashboard Page
export const AdminDashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axios.get(`${API}/admin/stats`);
        setStats(response.data);
      } catch (error) {
        console.error('Failed to fetch stats:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-12 h-12 border-4 border-black border-t-primary animate-spin"></div>
      </div>
    );
  }

  const statCards = [
    { label: 'Total Products', value: stats?.total_products || 0, icon: Package, color: 'bg-primary' },
    { label: 'Total Orders', value: stats?.total_orders || 0, icon: ShoppingCart, color: 'bg-secondary' },
    { label: 'Pending Orders', value: stats?.pending_orders || 0, icon: AlertCircle, color: 'bg-accent' },
    { label: 'Total Revenue', value: `$${(stats?.total_revenue || 0).toFixed(2)}`, icon: DollarSign, color: 'bg-black' },
  ];

  return (
    <div data-testid="admin-dashboard-page">
      <h1 className="font-syne text-3xl font-extrabold tracking-tighter mb-8">DASHBOARD</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => (
          <div
            key={stat.label}
            className="bg-white border-4 border-black p-6 shadow-brutal"
            data-testid={`stat-${stat.label.toLowerCase().replace(' ', '-')}`}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-muted-foreground uppercase tracking-widest text-xs font-bold">
                  {stat.label}
                </p>
                <p className="font-syne text-3xl font-extrabold tracking-tighter mt-2">
                  {stat.value}
                </p>
              </div>
              <div className={`${stat.color} ${stat.color === 'bg-black' ? 'text-white' : 'text-black'} p-3 border-2 border-black`}>
                <stat.icon className="w-6 h-6" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Links */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link to="/admin/products" className="bg-white border-4 border-black p-6 hover:shadow-brutal transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-syne font-bold text-xl">Manage Products</h3>
              <p className="text-muted-foreground mt-1">Add, edit, or remove products</p>
            </div>
            <ChevronRight className="w-6 h-6" />
          </div>
        </Link>
        <Link to="/admin/orders" className="bg-white border-4 border-black p-6 hover:shadow-brutal transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-syne font-bold text-xl">Manage Orders</h3>
              <p className="text-muted-foreground mt-1">View and update order status</p>
            </div>
            <ChevronRight className="w-6 h-6" />
          </div>
        </Link>
      </div>
    </div>
  );
};

// Admin Products Page
export const AdminProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: 'clothes',
    image_url: '',
    featured: false,
    variants: [],
  });

  const fetchProducts = async () => {
    try {
      const response = await axios.get(`${API}/products`);
      setProducts(response.data);
    } catch (error) {
      console.error('Failed to fetch products:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      category: 'clothes',
      image_url: '',
      featured: false,
      variants: [],
    });
    setEditingProduct(null);
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      category: product.category,
      image_url: product.image_url,
      featured: product.featured,
      variants: product.variants || [],
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        price: parseFloat(formData.price),
      };

      if (editingProduct) {
        await axios.put(`${API}/admin/products/${editingProduct.id}`, payload);
        toast.success('Product updated');
      } else {
        await axios.post(`${API}/admin/products`, payload);
        toast.success('Product created');
      }

      setIsDialogOpen(false);
      resetForm();
      fetchProducts();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to save product');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await axios.delete(`${API}/admin/products/${id}`);
      toast.success('Product deleted');
      fetchProducts();
    } catch (error) {
      toast.error('Failed to delete product');
    }
  };

  const addVariant = () => {
    setFormData({
      ...formData,
      variants: [...formData.variants, { size: '', color: '', stock: 0, price_modifier: 0 }],
    });
  };

  const updateVariant = (index, field, value) => {
    const newVariants = [...formData.variants];
    newVariants[index][field] = field === 'stock' || field === 'price_modifier' ? parseFloat(value) || 0 : value;
    setFormData({ ...formData, variants: newVariants });
  };

  const removeVariant = (index) => {
    setFormData({
      ...formData,
      variants: formData.variants.filter((_, i) => i !== index),
    });
  };

  return (
    <div data-testid="admin-products-page">
      <div className="flex justify-between items-center mb-8">
        <h1 className="font-syne text-3xl font-extrabold tracking-tighter">PRODUCTS</h1>
        <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button className="btn-brutal-primary flex items-center gap-2" data-testid="add-product-btn">
              <Plus className="w-4 h-4" /> ADD PRODUCT
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto border-4 border-black">
            <DialogHeader>
              <DialogTitle className="font-syne text-2xl font-extrabold tracking-tighter">
                {editingProduct ? 'EDIT PRODUCT' : 'ADD NEW PRODUCT'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="font-bold uppercase tracking-widest text-xs">Name</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="input-brutal mt-1"
                    required
                    data-testid="product-name-input"
                  />
                </div>
                <div>
                  <Label className="font-bold uppercase tracking-widest text-xs">Price ($)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="input-brutal mt-1"
                    required
                    data-testid="product-price-input"
                  />
                </div>
              </div>

              <div>
                <Label className="font-bold uppercase tracking-widest text-xs">Description</Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="input-brutal mt-1 min-h-[100px]"
                  required
                  data-testid="product-description-input"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="font-bold uppercase tracking-widest text-xs">Category</Label>
                  <Select value={formData.category} onValueChange={(v) => setFormData({ ...formData, category: v })}>
                    <SelectTrigger className="mt-1 border-2 border-black" data-testid="product-category-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="border-2 border-black">
                      <SelectItem value="clothes">Clothes</SelectItem>
                      <SelectItem value="jewelry">Jewelry</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="font-bold uppercase tracking-widest text-xs">Image URL</Label>
                  <Input
                    value={formData.image_url}
                    onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                    className="input-brutal mt-1"
                    required
                    data-testid="product-image-input"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="featured"
                  checked={formData.featured}
                  onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                  className="w-5 h-5 border-2 border-black"
                  data-testid="product-featured-checkbox"
                />
                <Label htmlFor="featured" className="font-bold uppercase tracking-widest text-xs">Featured Product</Label>
              </div>

              {/* Variants */}
              <div className="border-t-2 border-black pt-4">
                <div className="flex justify-between items-center mb-4">
                  <Label className="font-bold uppercase tracking-widest text-xs">VARIANTS</Label>
                  <Button type="button" onClick={addVariant} className="btn-brutal-secondary text-xs px-3 py-1">
                    <Plus className="w-3 h-3 mr-1" /> ADD VARIANT
                  </Button>
                </div>
                {formData.variants.map((variant, index) => (
                  <div key={index} className="grid grid-cols-5 gap-2 mb-2">
                    <Input
                      placeholder="Size"
                      value={variant.size}
                      onChange={(e) => updateVariant(index, 'size', e.target.value)}
                      className="input-brutal text-sm h-10"
                    />
                    <Input
                      placeholder="Color"
                      value={variant.color}
                      onChange={(e) => updateVariant(index, 'color', e.target.value)}
                      className="input-brutal text-sm h-10"
                    />
                    <Input
                      type="number"
                      placeholder="Stock"
                      value={variant.stock}
                      onChange={(e) => updateVariant(index, 'stock', e.target.value)}
                      className="input-brutal text-sm h-10"
                    />
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="+/-$"
                      value={variant.price_modifier}
                      onChange={(e) => updateVariant(index, 'price_modifier', e.target.value)}
                      className="input-brutal text-sm h-10"
                    />
                    <Button type="button" onClick={() => removeVariant(index)} variant="ghost" className="text-destructive">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>

              <Button type="submit" className="btn-brutal-primary w-full" data-testid="save-product-btn">
                {editingProduct ? 'UPDATE PRODUCT' : 'CREATE PRODUCT'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-12 h-12 border-4 border-black border-t-primary animate-spin"></div>
        </div>
      ) : (
        <div className="bg-white border-4 border-black overflow-x-auto">
          <table className="w-full" data-testid="products-table">
            <thead className="bg-black text-white">
              <tr>
                <th className="px-4 py-3 text-left font-bold uppercase tracking-widest text-xs">Product</th>
                <th className="px-4 py-3 text-left font-bold uppercase tracking-widest text-xs">Category</th>
                <th className="px-4 py-3 text-left font-bold uppercase tracking-widest text-xs">Price</th>
                <th className="px-4 py-3 text-left font-bold uppercase tracking-widest text-xs">Variants</th>
                <th className="px-4 py-3 text-right font-bold uppercase tracking-widest text-xs">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id} className="border-b border-black/10" data-testid={`product-row-${product.id}`}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img src={product.image_url} alt={product.name} className="w-12 h-12 object-cover border border-black" />
                      <div>
                        <p className="font-bold">{product.name}</p>
                        {product.featured && <span className="badge-brutal bg-primary text-white text-xs">FEATURED</span>}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`badge-brutal text-xs ${product.category === 'clothes' ? 'badge-clothes' : 'badge-jewelry'}`}>
                      {product.category.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-bold">${product.price.toFixed(2)}</td>
                  <td className="px-4 py-3">{product.variants?.length || 0} variants</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Link to={`/products/${product.id}`} target="_blank">
                        <Button variant="ghost" size="sm" className="p-2">
                          <Eye className="w-4 h-4" />
                        </Button>
                      </Link>
                      <Button variant="ghost" size="sm" className="p-2" onClick={() => handleEdit(product)} data-testid={`edit-product-${product.id}`}>
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm" className="p-2 text-destructive" onClick={() => handleDelete(product.id)} data-testid={`delete-product-${product.id}`}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

// Admin Orders Page
export const AdminOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');

  const fetchOrders = async () => {
    try {
      const params = statusFilter !== 'all' ? `?status=${statusFilter}` : '';
      const response = await axios.get(`${API}/admin/orders${params}`);
      setOrders(response.data);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [statusFilter]);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await axios.put(`${API}/admin/orders/${orderId}/status?status=${newStatus}`);
      toast.success('Order status updated');
      fetchOrders();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const statusOptions = ['pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled'];

  const statusColors = {
    pending: 'bg-yellow-400 text-black',
    paid: 'bg-green-400 text-black',
    processing: 'bg-blue-400 text-black',
    shipped: 'bg-purple-400 text-white',
    delivered: 'bg-accent text-black',
    cancelled: 'bg-red-500 text-white',
  };

  return (
    <div data-testid="admin-orders-page">
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <h1 className="font-syne text-3xl font-extrabold tracking-tighter">ORDERS</h1>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-48 border-2 border-black" data-testid="status-filter">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent className="border-2 border-black">
            <SelectItem value="all">All Orders</SelectItem>
            {statusOptions.map((status) => (
              <SelectItem key={status} value={status}>{status.charAt(0).toUpperCase() + status.slice(1)}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-12 h-12 border-4 border-black border-t-primary animate-spin"></div>
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-20 bg-white border-4 border-black">
          <ShoppingCart className="w-16 h-16 mx-auto mb-4" />
          <h2 className="font-syne text-2xl font-bold">No orders found</h2>
        </div>
      ) : (
        <div className="space-y-4" data-testid="orders-list">
          {orders.map((order) => (
            <div key={order.id} className="bg-white border-4 border-black p-6" data-testid={`order-row-${order.id}`}>
              <div className="flex flex-wrap justify-between items-start gap-4 mb-4">
                <div>
                  <p className="text-sm text-muted-foreground font-bold">ORDER #{order.id.slice(0, 8).toUpperCase()}</p>
                  <p className="font-syne text-2xl font-extrabold">${order.total.toFixed(2)}</p>
                  <p className="text-sm text-muted-foreground">{new Date(order.created_at).toLocaleString()}</p>
                </div>
                <div className="flex items-center gap-4">
                  <Select value={order.status} onValueChange={(v) => handleStatusChange(order.id, v)}>
                    <SelectTrigger className={`w-40 border-2 border-black ${statusColors[order.status]}`} data-testid={`status-select-${order.id}`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="border-2 border-black">
                      {statusOptions.map((status) => (
                        <SelectItem key={status} value={status}>{status.charAt(0).toUpperCase() + status.slice(1)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Order Items */}
              <div className="border-t-2 border-black/10 pt-4">
                <p className="font-bold uppercase tracking-widest text-xs mb-2">Items:</p>
                <div className="space-y-1">
                  {order.items.map((item, index) => (
                    <p key={index} className="text-sm">
                      {item.quantity}x {item.product_name} 
                      {item.size && ` (${item.size})`}
                      {item.color && ` - ${item.color}`}
                      <span className="font-bold ml-2">${item.item_total.toFixed(2)}</span>
                    </p>
                  ))}
                </div>
              </div>

              {/* Shipping */}
              <div className="border-t-2 border-black/10 pt-4 mt-4">
                <p className="font-bold uppercase tracking-widest text-xs mb-2">Ship To:</p>
                <p className="text-sm text-muted-foreground">
                  {order.shipping_address}, {order.shipping_city}, {order.shipping_zip}, {order.shipping_country}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
