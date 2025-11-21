import React from 'react';

interface AvatarProps {
  src: string;
  alt: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  isActive?: boolean;
  className?: string;
}

const Avatar: React.FC<AvatarProps> = ({ src, alt, size = 'md', isActive = false, className = '' }) => {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
    xl: 'w-24 h-24',
  };

  // Default placeholder if image fails (or fallback logic could go here)
  // Using Picsum for error fallback in onError, but primary is the passed src
  
  return (
    <div className={`relative ${className}`}>
      <div className={`
        rounded-full overflow-hidden border-2 
        ${isActive ? 'border-green-400 shadow-[0_0_10px_rgba(74,222,128,0.5)]' : 'border-slate-600'}
        ${sizeClasses[size]}
        transition-all duration-300
      `}>
        <img 
          src={src} 
          alt={alt}
          className="w-full h-full object-cover"
          onError={(e) => {
            // Fallback to standard placeholder if local avatar missing
            (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${alt}&background=random`;
          }}
        />
      </div>
      {isActive && (
        <span className="absolute bottom-0 right-0 block h-3 w-3 rounded-full ring-2 ring-slate-900 bg-green-400 animate-pulse" />
      )}
    </div>
  );
};

export default Avatar;