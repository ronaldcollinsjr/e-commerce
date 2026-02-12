import React from 'react';
import Marquee from 'react-fast-marquee';

export const MarqueeWrapper = ({ children, className = '', speed = 50, ...props }) => {
  return (
    <Marquee
      className={`bg-black text-white py-3 border-y-2 border-primary ${className}`}
      speed={speed}
      gradient={false}
      {...props}
    >
      {children}
    </Marquee>
  );
};

export const MarqueeItem = ({ children }) => {
  return (
    <span className="mx-8 font-syne font-bold uppercase tracking-widest text-sm flex items-center gap-2">
      <span className="w-2 h-2 bg-primary"></span>
      {children}
    </span>
  );
};
