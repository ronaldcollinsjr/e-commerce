import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Truck, Shield } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { MarqueeWrapper, MarqueeItem } from '../components/Marquee';
import { Button } from '../components/ui/button';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const HomePage = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const response = await axios.get(`${API}/products?featured=true`);
        setFeaturedProducts(response.data.slice(0, 4));
      } catch (error) {
        console.error('Failed to fetch products:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  return (
    <div className="min-h-screen" data-testid="home-page">
      {/* Hero Section */}
      <section className="relative bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 py-12 lg:py-20">
            {/* Left Content */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="flex flex-col justify-center"
            >
              <span className="badge-brutal bg-secondary text-black w-fit mb-6">
                NEW COLLECTION 2024
              </span>
              <h1 className="font-syne text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tighter leading-none mb-6">
                BOLD.<br />
                <span className="text-primary">UNIQUE.</span><br />
                YOURS.
              </h1>
              <p className="text-lg text-muted-foreground max-w-md mb-8">
                Custom clothes and jewelry for those who refuse to blend in. Make your statement.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link to="/products" data-testid="shop-now-btn">
                  <Button className="btn-brutal-primary px-8 py-4 text-lg flex items-center gap-2">
                    SHOP NOW <ArrowRight className="w-5 h-5" />
                  </Button>
                </Link>
                <Link to="/products?featured=true" data-testid="view-featured-btn">
                  <Button className="btn-brutal-secondary px-8 py-4 text-lg">
                    VIEW FEATURED
                  </Button>
                </Link>
              </div>
            </motion.div>

            {/* Right Image */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative"
            >
              <div className="aspect-[4/5] border-4 border-black shadow-brutal-lg overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1764698192472-bdef82c89ac4?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NzB8MHwxfHNlYXJjaHwxfHxmYXNoaW9uJTIwbW9kZWwlMjBib2xkJTIwY29sb3JmdWwlMjBzdHJlZXR3ZWFyfGVufDB8fHx8MTc3MDkzMDkxN3ww&ixlib=rb-4.1.0&q=85"
                  alt="Fashion model"
                  className="w-full h-full object-cover"
                />
              </div>
              {/* Floating Badge */}
              <div className="absolute -bottom-4 -left-4 bg-accent border-4 border-black p-4 shadow-brutal">
                <p className="font-syne font-bold text-2xl">50+</p>
                <p className="text-sm uppercase tracking-widest">Unique Pieces</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Marquee */}
      <MarqueeWrapper>
        <MarqueeItem>FREE SHIPPING OVER $100</MarqueeItem>
        <MarqueeItem>HANDCRAFTED WITH LOVE</MarqueeItem>
        <MarqueeItem>30-DAY RETURNS</MarqueeItem>
        <MarqueeItem>SECURE CHECKOUT</MarqueeItem>
        <MarqueeItem>FREE SHIPPING OVER $100</MarqueeItem>
        <MarqueeItem>HANDCRAFTED WITH LOVE</MarqueeItem>
      </MarqueeWrapper>

      {/* Categories */}
      <section className="py-16 bg-muted noise-overlay">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <h2 className="font-syne text-4xl font-extrabold tracking-tighter mb-12 text-left">
            SHOP BY CATEGORY
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Clothes Category */}
            <Link to="/products?category=clothes" className="group" data-testid="category-clothes">
              <motion.div
                whileHover={{ scale: 1.02 }}
                className="relative aspect-[4/3] border-4 border-black overflow-hidden shadow-brutal"
              >
                <img
                  src="https://images.unsplash.com/photo-1764698192271-d6888c24e071?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NzB8MHwxfHNlYXJjaHwyfHxmYXNoaW9uJTIwbW9kZWwlMjBib2xkJTIwY29sb3JmdWwlMjBzdHJlZXR3ZWFyfGVufDB8fHx8MTc3MDkzMDkxN3ww&ixlib=rb-4.1.0&q=85"
                  alt="Clothes category"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-black/40 flex items-end p-6">
                  <div>
                    <h3 className="font-syne text-4xl font-extrabold text-white tracking-tighter">CLOTHES</h3>
                    <p className="text-white/80 mt-2">Hoodies, Jackets, Tees & More</p>
                  </div>
                </div>
              </motion.div>
            </Link>

            {/* Jewelry Category */}
            <Link to="/products?category=jewelry" className="group" data-testid="category-jewelry">
              <motion.div
                whileHover={{ scale: 1.02 }}
                className="relative aspect-[4/3] border-4 border-black overflow-hidden shadow-brutal"
              >
                <img
                  src="https://images.unsplash.com/photo-1657869208369-6d6e7f5b7013?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2ODh8MHwxfHNlYXJjaHwxfHx1bmlxdWUlMjBqZXdlbHJ5JTIwZ29sZCUyMHNpbHZlciUyMGNsb3NlJTIwdXAlMjBhcnRpc3RpY3xlbnwwfHx8fDE3NzA5MzA5MTl8MA&ixlib=rb-4.1.0&q=85"
                  alt="Jewelry category"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-black/40 flex items-end p-6">
                  <div>
                    <h3 className="font-syne text-4xl font-extrabold text-white tracking-tighter">JEWELRY</h3>
                    <p className="text-white/80 mt-2">Rings, Necklaces, Earrings & Bracelets</p>
                  </div>
                </div>
              </motion.div>
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12">
            <div>
              <span className="badge-brutal bg-primary text-white mb-4 inline-block">HOT PICKS</span>
              <h2 className="font-syne text-4xl font-extrabold tracking-tighter">
                FEATURED PRODUCTS
              </h2>
            </div>
            <Link to="/products?featured=true" className="nav-link hidden sm:block">
              VIEW ALL <ArrowRight className="inline w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="aspect-square skeleton border-2 border-black"></div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-black text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex items-start gap-4 p-6 border-2 border-white">
              <Truck className="w-10 h-10 text-secondary flex-shrink-0" />
              <div>
                <h3 className="font-syne font-bold text-xl mb-2">FREE SHIPPING</h3>
                <p className="text-gray-400">On orders over $100. Fast & reliable delivery.</p>
              </div>
            </div>
            <div className="flex items-start gap-4 p-6 border-2 border-white">
              <Shield className="w-10 h-10 text-secondary flex-shrink-0" />
              <div>
                <h3 className="font-syne font-bold text-xl mb-2">SECURE PAYMENT</h3>
                <p className="text-gray-400">PayPal protected checkout. Shop with confidence.</p>
              </div>
            </div>
            <div className="flex items-start gap-4 p-6 border-2 border-white">
              <Sparkles className="w-10 h-10 text-secondary flex-shrink-0" />
              <div>
                <h3 className="font-syne font-bold text-xl mb-2">UNIQUE DESIGNS</h3>
                <p className="text-gray-400">Each piece is crafted to stand out from the crowd.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-syne text-4xl sm:text-5xl font-extrabold tracking-tighter mb-6">
            READY TO STAND OUT?
          </h2>
          <p className="text-lg text-white/80 max-w-2xl mx-auto mb-8">
            Join thousands of style rebels who choose to be different. Your unique style journey starts here.
          </p>
          <Link to="/products">
            <Button className="btn-brutal bg-black text-white border-white hover:bg-white hover:text-black px-10 py-4 text-lg">
              EXPLORE COLLECTION
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
