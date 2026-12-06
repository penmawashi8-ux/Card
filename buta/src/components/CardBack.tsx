'use client';

import React from 'react';

interface CardBackProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  onClick?: () => void;
  disabled?: boolean;
  highlighted?: boolean;
  className?: string;
  label?: string;
}

const SIZE_CLASSES = {
  sm: 'w-10 h-14',
  md: 'w-14 h-20',
  lg: 'w-16 h-24',
  xl: 'w-20 h-28',
} as const;

export default function CardBack({
  size = 'md',
  onClick,
  disabled = false,
  highlighted = false,
  className = '',
  label,
}: CardBackProps) {
  const sizeClass = SIZE_CLASSES[size];

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || !onClick}
      className={[
 'relative rounded-lg select-none transition-all duration-150',
 'border-2 shadow-md overflow-hidden',
        highlighted
          ? 'border-[#4a3524] ring-2 ring-[#d8a01a]'
          : 'border-[#4a3524]',
        onClick && !disabled
          ? 'cursor-pointer hover:-translate-y-1 hover:shadow-lg active:scale-95'
          : 'cursor-default',
        disabled ? 'opacity-40' : '',
        sizeClass,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={{
        background:
 'repeating-linear-gradient(45deg, #cf4b3c 0px, #cf4b3c 8px, #b43a2d 8px, #b43a2d 16px)',
      }}
    >
      {/* Inner border decoration */}
      <span
        className="absolute inset-1 rounded border-2 border-[#4a3524] pointer-events-none"
        aria-hidden
      />
      {label && (
        <span className="absolute inset-0 flex items-center justify-center text-[#4a3524] text-xs font-bold">
          {label}
        </span>
      )}
    </button>
  );
}
