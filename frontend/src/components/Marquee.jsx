import React from 'react';
import FastMarquee from 'react-fast-marquee';

export const Marquee = ({ children, className = '', speed = 50, ...props }) => {
  return (
    <FastMarquee
      className={`bg-black text-white py-3 border-y-2 border-primary ${className}`}
      speed={speed}
      gradient={false}
      {...props}
    >
      {children}
    </FastMarquee>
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
