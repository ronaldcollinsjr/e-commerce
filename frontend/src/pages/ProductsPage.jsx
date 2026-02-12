import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { Search, Filter, X } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const ProductsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const category = searchParams.get('category') || '';
  const featured = searchParams.get('featured') || '';

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const params = new URLSearchParams();
        if (category) params.append('category', category);
        if (featured === 'true') params.append('featured', 'true');
        if (searchQuery) params.append('search', searchQuery);

        const response = await axios.get(`${API}/products?${params.toString()}`);
        setProducts(response.data);
      } catch (error) {
        console.error('Failed to fetch products:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [category, featured, searchQuery]);

  const handleCategoryChange = (value) => {
    if (value === 'all') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', value);
    }
    setSearchParams(searchParams);
  };

  const handleFeaturedChange = (value) => {
    if (value === 'all') {
      searchParams.delete('featured');
    } else {
      searchParams.set('featured', value);
    }
    setSearchParams(searchParams);
  };

  const clearFilters = () => {
    setSearchParams({});
    setSearchQuery('');
  };

  const hasFilters = category || featured || searchQuery;

  return (
    <div className="min-h-screen bg-white" data-testid="products-page">
      {/* Header */}
      <div className="border-b-2 border-black py-8 bg-muted">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-syne text-4xl sm:text-5xl font-extrabold tracking-tighter">
            {category ? category.toUpperCase() : featured === 'true' ? 'FEATURED' : 'ALL PRODUCTS'}
          </h1>
          <p className="text-muted-foreground mt-2">
            {products.length} product{products.length !== 1 ? 's' : ''} found
          </p>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="border-b-2 border-black py-4 sticky top-16 bg-white z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap gap-4 items-center justify-between">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-brutal pl-10"
                data-testid="search-input"
              />
            </div>

            {/* Desktop Filters */}
            <div className="hidden md:flex items-center gap-4">
              <Select value={category || 'all'} onValueChange={handleCategoryChange}>
                <SelectTrigger className="w-40 border-2 border-black" data-testid="category-filter">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent className="border-2 border-black">
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="clothes">Clothes</SelectItem>
                  <SelectItem value="jewelry">Jewelry</SelectItem>
                </SelectContent>
              </Select>

              <Select value={featured || 'all'} onValueChange={handleFeaturedChange}>
                <SelectTrigger className="w-40 border-2 border-black" data-testid="featured-filter">
                  <SelectValue placeholder="Featured" />
                </SelectTrigger>
                <SelectContent className="border-2 border-black">
                  <SelectItem value="all">All Products</SelectItem>
                  <SelectItem value="true">Featured Only</SelectItem>
                </SelectContent>
              </Select>

              {hasFilters && (
                <Button
                  variant="ghost"
                  onClick={clearFilters}
                  className="text-sm flex items-center gap-1"
                  data-testid="clear-filters"
                >
                  <X className="w-4 h-4" /> Clear
                </Button>
              )}
            </div>

            {/* Mobile Filter Toggle */}
            <Button
              variant="outline"
              className="md:hidden border-2 border-black"
              onClick={() => setShowFilters(!showFilters)}
              data-testid="mobile-filter-toggle"
            >
              <Filter className="w-4 h-4 mr-2" /> Filters
            </Button>
          </div>

          {/* Mobile Filters */}
          {showFilters && (
            <div className="md:hidden mt-4 pt-4 border-t-2 border-black flex flex-col gap-4">
              <Select value={category || 'all'} onValueChange={handleCategoryChange}>
                <SelectTrigger className="w-full border-2 border-black">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent className="border-2 border-black">
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="clothes">Clothes</SelectItem>
                  <SelectItem value="jewelry">Jewelry</SelectItem>
                </SelectContent>
              </Select>

              <Select value={featured || 'all'} onValueChange={handleFeaturedChange}>
                <SelectTrigger className="w-full border-2 border-black">
                  <SelectValue placeholder="Featured" />
                </SelectTrigger>
                <SelectContent className="border-2 border-black">
                  <SelectItem value="all">All Products</SelectItem>
                  <SelectItem value="true">Featured Only</SelectItem>
                </SelectContent>
              </Select>

              {hasFilters && (
                <Button
                  variant="ghost"
                  onClick={clearFilters}
                  className="text-sm flex items-center gap-1 justify-center"
                >
                  <X className="w-4 h-4" /> Clear Filters
                </Button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Products Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="aspect-square skeleton border-2 border-black"></div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20">
            <h2 className="font-syne text-2xl font-bold mb-4">No products found</h2>
            <p className="text-muted-foreground mb-6">Try adjusting your filters or search query.</p>
            <Button onClick={clearFilters} className="btn-brutal-primary">
              Clear Filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" data-testid="products-grid">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductsPage;
