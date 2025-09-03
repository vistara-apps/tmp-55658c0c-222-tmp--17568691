'use client';

import { useState, useEffect } from 'react';
import { FilterOptions } from '@/types';

interface FilterBarProps {
  onFilterChange: (filters: FilterOptions) => void;
  availableTags: string[];
  availableCategories: string[];
  initialFilters?: FilterOptions;
}

export default function FilterBar({
  onFilterChange,
  availableTags,
  availableCategories,
  initialFilters = {},
}: FilterBarProps) {
  const [filters, setFilters] = useState<FilterOptions>(initialFilters);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'trend' | 'distance' | 'rating'>(initialFilters.sort_by || 'trend');

  // Update parent component when filters change
  useEffect(() => {
    onFilterChange({ ...filters, sort_by: sortBy });
  }, [filters, sortBy, onFilterChange]);

  // Toggle vibe tag filter
  const toggleVibeTag = (tag: string) => {
    setFilters(prev => {
      const currentTags = prev.vibe_tags || [];
      
      if (currentTags.includes(tag)) {
        return {
          ...prev,
          vibe_tags: currentTags.filter(t => t !== tag),
        };
      } else {
        return {
          ...prev,
          vibe_tags: [...currentTags, tag],
        };
      }
    });
  };

  // Toggle category filter
  const toggleCategory = (category: string) => {
    setFilters(prev => {
      const currentCategories = prev.categories || [];
      
      if (currentCategories.includes(category)) {
        return {
          ...prev,
          categories: currentCategories.filter(c => c !== category),
        };
      } else {
        return {
          ...prev,
          categories: [...currentCategories, category],
        };
      }
    });
  };

  // Handle distance filter change
  const handleDistanceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const distance = parseInt(e.target.value);
    setFilters(prev => ({ ...prev, distance }));
  };

  // Handle trend score filter change
  const handleTrendScoreChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const min_trend_score = parseInt(e.target.value);
    setFilters(prev => ({ ...prev, min_trend_score }));
  };

  // Handle sort change
  const handleSortChange = (sort: 'trend' | 'distance' | 'rating') => {
    setSortBy(sort);
  };

  // Reset all filters
  const resetFilters = () => {
    setFilters({});
    setSortBy('trend');
  };

  return (
    <div className="bg-surface rounded-lg shadow-card overflow-hidden mb-6">
      <div className="p-4">
        <div className="flex justify-between items-center">
          <h3 className="text-heading">Filters</h3>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-primary"
          >
            {isExpanded ? 'Collapse' : 'Expand'}
          </button>
        </div>
        
        {/* Quick filters (always visible) */}
        <div className="mt-4 flex flex-wrap gap-2">
          {availableTags.slice(0, 8).map(tag => (
            <button
              key={tag}
              onClick={() => toggleVibeTag(tag)}
              className={`px-3 py-1 text-sm rounded-full transition-colors ${
                filters.vibe_tags?.includes(tag)
                  ? 'bg-primary text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
        
        {/* Sort options (always visible) */}
        <div className="mt-4">
          <p className="text-sm font-medium text-gray-700 mb-2">Sort by:</p>
          <div className="flex gap-2">
            <button
              onClick={() => handleSortChange('trend')}
              className={`px-3 py-1 text-sm rounded-md ${
                sortBy === 'trend'
                  ? 'bg-primary text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Trending
            </button>
            <button
              onClick={() => handleSortChange('distance')}
              className={`px-3 py-1 text-sm rounded-md ${
                sortBy === 'distance'
                  ? 'bg-primary text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Distance
            </button>
            <button
              onClick={() => handleSortChange('rating')}
              className={`px-3 py-1 text-sm rounded-md ${
                sortBy === 'rating'
                  ? 'bg-primary text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Rating
            </button>
          </div>
        </div>
      </div>
      
      {/* Expanded filters */}
      {isExpanded && (
        <div className="p-4 border-t border-gray-200">
          {/* Vibe tags */}
          <div className="mb-4">
            <p className="text-sm font-medium text-gray-700 mb-2">Vibe Tags:</p>
            <div className="flex flex-wrap gap-2">
              {availableTags.map(tag => (
                <button
                  key={tag}
                  onClick={() => toggleVibeTag(tag)}
                  className={`px-3 py-1 text-sm rounded-full transition-colors ${
                    filters.vibe_tags?.includes(tag)
                      ? 'bg-primary text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
          
          {/* Categories */}
          <div className="mb-4">
            <p className="text-sm font-medium text-gray-700 mb-2">Categories:</p>
            <div className="flex flex-wrap gap-2">
              {availableCategories.map(category => (
                <button
                  key={category}
                  onClick={() => toggleCategory(category)}
                  className={`px-3 py-1 text-sm rounded-md transition-colors ${
                    filters.categories?.includes(category)
                      ? 'bg-primary text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
          
          {/* Distance slider */}
          <div className="mb-4">
            <label htmlFor="distance" className="block text-sm font-medium text-gray-700 mb-1">
              Maximum Distance: {filters.distance || 10} km
            </label>
            <input
              type="range"
              id="distance"
              min="1"
              max="50"
              value={filters.distance || 10}
              onChange={handleDistanceChange}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>1km</span>
              <span>25km</span>
              <span>50km</span>
            </div>
          </div>
          
          {/* Trend score slider */}
          <div className="mb-4">
            <label htmlFor="trendScore" className="block text-sm font-medium text-gray-700 mb-1">
              Minimum Trend Score: {filters.min_trend_score || 0}
            </label>
            <input
              type="range"
              id="trendScore"
              min="0"
              max="100"
              value={filters.min_trend_score || 0}
              onChange={handleTrendScoreChange}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>0</span>
              <span>50</span>
              <span>100</span>
            </div>
          </div>
          
          {/* Reset button */}
          <button
            onClick={resetFilters}
            className="w-full px-4 py-2 bg-gray-100 text-gray-800 rounded-md hover:bg-gray-200"
          >
            Reset All Filters
          </button>
        </div>
      )}
    </div>
  );
}

