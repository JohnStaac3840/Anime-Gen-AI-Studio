
import React from 'react';

interface TooltipProps {
  children: React.ReactNode;
  content: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
}

const Tooltip: React.FC<TooltipProps> = ({ children, content, position = 'top' }) => {
  const positionClasses = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2',
  };

  const arrowClasses = {
    top: 'top-full left-1/2 -translate-x-1/2 border-t-slate-800 dark:border-t-indigo-600',
    bottom: 'bottom-full left-1/2 -translate-x-1/2 border-b-slate-800 dark:border-b-indigo-600',
    left: 'left-full top-1/2 -translate-y-1/2 border-l-slate-800 dark:border-l-indigo-600',
    right: 'right-full top-1/2 -translate-y-1/2 border-r-slate-800 dark:border-r-indigo-600',
  };

  return (
    <div className="relative group inline-block">
      {children}
      <div className={`absolute z-[100] invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none ${positionClasses[position]}`}>
        <div className="bg-slate-800 dark:bg-indigo-600 text-white text-[10px] font-bold py-1.5 px-3 rounded-md shadow-xl whitespace-nowrap uppercase tracking-wider border border-white/10">
          {content}
          <div className={`absolute w-0 h-0 border-4 border-transparent ${arrowClasses[position]}`} />
        </div>
      </div>
    </div>
  );
};

export default Tooltip;
