import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, ArrowLeft, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { Button } from '../components/ui/button';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await axios.get(`${API}/products/${id}`);
        setProduct(response.data);
        // Set default selections
        if (response.data.variants.length > 0) {
          const firstVariant = response.data.variants[0];
          setSelectedSize(firstVariant.size || '');
          setSelectedColor(firstVariant.color || '');
        }
      } catch (error) {
        console.error('Failed to fetch product:', error);
        toast.error('Product not found');
        navigate('/products');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id, navigate]);

  // Get unique sizes and colors
  const sizes = [...new Set(product?.variants?.map(v => v.size).filter(Boolean))];
  const colors = [...new Set(product?.variants?.map(v => v.color).filter(Boolean))];

  // Find current variant
  const currentVariant = product?.variants?.find(
    v => v.size === selectedSize && v.color === selectedColor
  );

  const currentPrice = product ? product.price + (currentVariant?.price_modifier || 0) : 0;
  const inStock = currentVariant ? currentVariant.stock > 0 : false;
  const fallbackImage = product?.category === 'clothes' 
    ? 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=600'
    : 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=600';

  const handleAddToCart = async () => {
    if (!user) {
      toast.error('Please login to add items to cart');
      navigate('/login');
      return;
    }

    if (!inStock) {
      toast.error('This variant is out of stock');
      return;
    }

    try {
      setAdding(true);
      await addToCart(product.id, quantity, selectedSize, selectedColor);
      toast.success('Added to cart!');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to add to cart');
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-black border-t-primary animate-spin"></div>
      </div>
    );
  }

  if (!product) return null;

  return (
    <div className="min-h-screen bg-white" data-testid="product-detail-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 mb-8 nav-link"
          data-testid="back-button"
        >
          <ArrowLeft className="w-4 h-4" /> BACK
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Image */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="aspect-square border-4 border-black shadow-brutal-lg overflow-hidden"
          >
            <img
              src={imgError ? fallbackImage : product.image_url}
              alt={product.name}
              className="w-full h-full object-cover"
              data-testid="product-image"
              onError={() => setImgError(true)}
            />
          </motion.div>

          {/* Details */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex flex-col"
          >
            {/* Category Badge */}
            <span className={`badge-brutal w-fit mb-4 ${product.category === 'clothes' ? 'badge-clothes' : 'badge-jewelry'}`}>
              {product.category.toUpperCase()}
            </span>

            {/* Title & Price */}
            <h1 className="font-syne text-4xl sm:text-5xl font-extrabold tracking-tighter" data-testid="product-name">
              {product.name}
            </h1>
            <p className="text-3xl font-bold mt-4" data-testid="product-price">
              ${currentPrice.toFixed(2)}
            </p>

            {/* Description */}
            <p className="text-muted-foreground mt-6 text-lg">
              {product.description}
            </p>

            {/* Variants */}
            <div className="mt-8 space-y-6">
              {/* Size Selection */}
              {sizes.length > 0 && (
                <div>
                  <label className="font-bold uppercase tracking-widest text-sm mb-3 block">
                    SIZE
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {sizes.map((size) => (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={`px-4 py-2 border-2 border-black font-bold uppercase transition-all ${
                          selectedSize === size
                            ? 'bg-black text-white'
                            : 'bg-white hover:bg-muted'
                        }`}
                        data-testid={`size-${size}`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Color Selection */}
              {colors.length > 0 && (
                <div>
                  <label className="font-bold uppercase tracking-widest text-sm mb-3 block">
                    COLOR
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {colors.map((color) => (
                      <button
                        key={color}
                        onClick={() => setSelectedColor(color)}
                        className={`px-4 py-2 border-2 border-black font-bold uppercase transition-all ${
                          selectedColor === color
                            ? 'bg-black text-white'
                            : 'bg-white hover:bg-muted'
                        }`}
                        data-testid={`color-${color}`}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Stock Status */}
              <div className="flex items-center gap-2">
                {inStock ? (
                  <>
                    <Check className="w-5 h-5 text-green-600" />
                    <span className="text-green-600 font-bold">{currentVariant?.stock} in stock</span>
                  </>
                ) : (
                  <span className="text-destructive font-bold">Out of stock</span>
                )}
              </div>

              {/* Quantity */}
              <div>
                <label className="font-bold uppercase tracking-widest text-sm mb-3 block">
                  QUANTITY
                </label>
                <div className="flex items-center gap-0">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="qty-btn"
                    disabled={quantity <= 1}
                    data-testid="qty-decrease"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-16 h-10 border-y-2 border-black flex items-center justify-center font-bold" data-testid="qty-value">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(Math.min(currentVariant?.stock || 10, quantity + 1))}
                    className="qty-btn"
                    disabled={quantity >= (currentVariant?.stock || 10)}
                    data-testid="qty-increase"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Add to Cart Button */}
            <div className="mt-8">
              <Button
                onClick={handleAddToCart}
                disabled={!inStock || adding}
                className="btn-brutal-primary w-full py-4 text-lg flex items-center justify-center gap-2"
                data-testid="add-to-cart-btn"
              >
                <ShoppingBag className="w-5 h-5" />
                {adding ? 'ADDING...' : 'ADD TO CART'}
              </Button>
            </div>

            {/* Features */}
            <div className="mt-8 pt-8 border-t-2 border-black">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-primary"></div>
                  <span>Free shipping over $100</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-secondary"></div>
                  <span>30-day returns</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-accent"></div>
                  <span>Secure checkout</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-black"></div>
                  <span>Quality guaranteed</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;
