import React from 'react';
import { Category } from '../types';

interface CategoryFilterProps {
  activeCategory: Category | 'All' | 'Saved' | 'History';
  onSelectCategory: (category: Category | 'All' | 'Saved' | 'History') => void;
}

const categories = ['Saved', 'History', 'All', ...Object.values(Category)];

const CategoryFilter: React.FC<CategoryFilterProps> = ({ activeCategory, onSelectCategory }) => {
  return (
    <div className="flex overflow-x-auto space-x-2 py-4 scrollbar-hide mb-6">
      {categories.map((cat) => (
        <button
          key={cat}
          onClick={() => onSelectCategory(cat as Category | 'All' | 'Saved' | 'History')}
          className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-200 ${
            activeCategory === cat
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30'
              : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-indigo-600 dark:hover:text-white border border-slate-200 dark:border-slate-700'
          }`}
        >
          {cat}
        </button>
      ))}
    </div>
  );
};

export default CategoryFilter;