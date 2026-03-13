import React from 'react';

interface LoaderProps {
  fullScreen?: boolean;
  text?: string;
  className?: string;
}

export const Loader: React.FC<LoaderProps> = ({ fullScreen = false, text = "Loading...", className = "" }) => {
  const content = (
    <div className={`flex flex-col items-center justify-center gap-4 ${className}`}>
      <div className="w-12 h-12 rounded-full border-4 border-netflix-red border-t-transparent animate-spin"></div>
      {text && <p className="text-netflix-red font-medium animate-pulse">{text}</p>}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-netflix-black">
        {content}
      </div>
    );
  }

  return <div className="py-12 flex justify-center w-full">{content}</div>;
};
