import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export const ProductCard = ({ product }) => {
  const { id, name, price, category, image_url, featured } = product;

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
    >
      <Link 
        to={`/products/${id}`} 
        className="block product-card group"
        data-testid={`product-card-${id}`}
      >
        {/* Image Container */}
        <div className="relative aspect-square overflow-hidden border-b-2 border-black">
          <img
            src={image_url}
            alt={name}
            className="product-image w-full h-full object-cover transition-transform duration-500"
            loading="lazy"
          />
          {featured && (
            <span className="absolute top-2 left-2 badge-brutal bg-primary text-white">
              FEATURED
            </span>
          )}
          <span className={`absolute top-2 right-2 badge-brutal ${category === 'clothes' ? 'badge-clothes' : 'badge-jewelry'}`}>
            {category.toUpperCase()}
          </span>
        </div>

        {/* Info */}
        <div className="p-4">
          <h3 className="font-syne font-bold text-lg tracking-tight line-clamp-1 group-hover:text-primary transition-colors">
            {name}
          </h3>
          <p className="font-bold text-xl mt-2">
            ${price.toFixed(2)}
          </p>
        </div>
      </Link>
    </motion.div>
  );
};
