import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import React from 'react';

interface FilterControlsProps {
  sortBy: string;
  order: 'asc' | 'desc';
  onSortByChange: (sortBy: string) => void;
  onOrderChange: (order: 'asc' | 'desc') => void;
  onApplyFilters: () => void;
  sortOptions: { value: string; label: string }[];
  isLoading?: boolean;
}

const FilterControls: React.FC<FilterControlsProps> = ({ sortBy, order, onSortByChange, onOrderChange, onApplyFilters, sortOptions, isLoading = false }) => {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <select
        aria-label="Sort by"
        value={sortBy}
        onChange={(e) => onSortByChange(e.target.value)}
        disabled={isLoading}
        className="h-10 border border-input bg-card px-3 text-sm"
      >
        {sortOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      <div className="flex" role="group" aria-label="Sort order">
        <Button type="button" variant={order === 'asc' ? 'default' : 'outline'} aria-pressed={order === 'asc'} disabled={isLoading} onClick={() => onOrderChange('asc')}>
          Ascending
        </Button>
        <Button type="button" variant={order === 'desc' ? 'default' : 'outline'} aria-pressed={order === 'desc'} disabled={isLoading} onClick={() => onOrderChange('desc')} className="-ml-px">
          Descending
        </Button>
      </div>

      <Button type="button" variant="secondary" onClick={onApplyFilters} disabled={isLoading}>
        {isLoading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Applying...
          </>
        ) : (
          'Apply'
        )}
      </Button>
    </div>
  );
};

export default FilterControls;
