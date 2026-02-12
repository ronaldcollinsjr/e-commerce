import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export const ProductCard = ({ product }) => {
  const { id, name, price, category, image_url, featured } = product;
  const [imgError, setImgError] = React.useState(false);
  const fallbackImage = category === 'clothes' 
    ? 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=600'
    : 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=600';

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
            src={imgError ? fallbackImage : image_url}
            alt={name}
            className="product-image w-full h-full object-cover transition-transform duration-500"
            loading="lazy"
            onError={() => setImgError(true)}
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
