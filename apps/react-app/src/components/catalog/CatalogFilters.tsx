import {
  CATALOG_AVAILABILITY,
  CATALOG_AVAILABILITY_VALUES,
  CATALOG_SORT_LABELS,
  CATALOG_SORT_VALUES,
} from '@medicare/shared';
import type {
  CatalogAvailability,
  CatalogSort,
  MedicineCategory,
  MedicineCategorySummary,
  NormalizedCatalogQuery,
} from '@medicare/shared';
import { RotateCcw, Search } from 'lucide-react';
import type { FormEvent } from 'react';

import { Button } from '../ui/Button';

export interface CatalogFiltersProps {
  query: NormalizedCatalogQuery;
  categories: MedicineCategorySummary[];
  searchValue: string;
  hasActiveFilters: boolean;
  onSearchChange: (value: string) => void;
  onCategoryChange: (value: MedicineCategory | null) => void;
  onAvailabilityChange: (value: CatalogAvailability) => void;
  onSortChange: (value: CatalogSort) => void;
  onClear: () => void;
}

const AVAILABILITY_LABELS: Record<CatalogAvailability, string> = {
  [CATALOG_AVAILABILITY.ALL]: 'All medicines',
  [CATALOG_AVAILABILITY.IN_STOCK]: 'In stock only',
};

/**
 * The catalogue filter panel.
 *
 * Every control is a labelled native form element, so the panel is fully
 * operable with a keyboard and with a screen reader.
 */
export function CatalogFilters({
  query,
  categories,
  searchValue,
  hasActiveFilters,
  onSearchChange,
  onCategoryChange,
  onAvailabilityChange,
  onSortChange,
  onClear,
}: CatalogFiltersProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
  };

  return (
    <form
      className="mc-catalog-filters"
      onSubmit={handleSubmit}
      role="search"
      aria-label="Catalogue filters"
    >
      <div className="mc-catalog-filter-field">
        <label className="mc-catalog-filter-label" htmlFor="mc-catalog-search">
          Search medicines
        </label>
        <div className="mc-field">
          <Search size={18} aria-hidden="true" />
          <input
            id="mc-catalog-search"
            className="mc-field__input"
            type="search"
            name="search"
            autoComplete="off"
            placeholder="Name or brand"
            value={searchValue}
            onChange={(event) => onSearchChange(event.target.value)}
          />
        </div>
      </div>

      <div className="mc-catalog-filter-field">
        <label className="mc-catalog-filter-label" htmlFor="mc-catalog-category">
          Category
        </label>
        <select
          id="mc-catalog-category"
          className="mc-select"
          value={query.category ?? ''}
          onChange={(event) => {
            const value = event.target.value;

            onCategoryChange(value === '' ? null : (value as MedicineCategory));
          }}
        >
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category.slug} value={category.slug}>
              {category.label} ({category.count})
            </option>
          ))}
        </select>
      </div>

      <div className="mc-catalog-filter-field">
        <label className="mc-catalog-filter-label" htmlFor="mc-catalog-availability">
          Availability
        </label>
        <select
          id="mc-catalog-availability"
          className="mc-select"
          value={query.availability}
          onChange={(event) => onAvailabilityChange(event.target.value as CatalogAvailability)}
        >
          {CATALOG_AVAILABILITY_VALUES.map((value) => (
            <option key={value} value={value}>
              {AVAILABILITY_LABELS[value]}
            </option>
          ))}
        </select>
      </div>

      <div className="mc-catalog-filter-field">
        <label className="mc-catalog-filter-label" htmlFor="mc-catalog-sort">
          Sort by
        </label>
        <select
          id="mc-catalog-sort"
          className="mc-select"
          value={query.sort}
          onChange={(event) => onSortChange(event.target.value as CatalogSort)}
        >
          {CATALOG_SORT_VALUES.map((value) => (
            <option key={value} value={value}>
              {CATALOG_SORT_LABELS[value]}
            </option>
          ))}
        </select>
      </div>

      <Button
        variant="ghost"
        size="sm"
        block
        onClick={onClear}
        disabled={!hasActiveFilters}
        iconLeft={<RotateCcw size={16} />}
      >
        Clear filters
      </Button>
    </form>
  );
}
