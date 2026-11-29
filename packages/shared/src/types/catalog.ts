import type {
  CatalogAvailability,
  CatalogSort,
  DosageForm,
  MedicineCategory,
} from '../constants/catalog.js';

/**
 * Public, client-safe representation of a medicine.
 *
 * Only fields that are safe to show to a customer are exposed; internal
 * bookkeeping (the raw document, the isActive flag, moderation notes) never
 * leaves the API.
 */
export interface Medicine {
  id: string;
  name: string;
  slug: string;
  description: string;
  brand: string;
  category: MedicineCategory;
  /** Selling price in INR. */
  price: number;
  /** List price (MRP) in INR — never lower than the selling price. */
  mrp: number;
  /** Units currently available. */
  stock: number;
  /** Optional artwork URL — omitted when no image is available. */
  imageUrl?: string;
  /** Explicit flag — never derived from the name or the category. */
  requiresPrescription: boolean;
  dosageForm: DosageForm;
  strength?: string;
  packSize?: string;
  /** True when the entry comes from the development demo dataset. */
  isDemo: boolean;
  /** True when active in catalogue. */
  isActive?: boolean;
  /** Derived convenience flag: stock is greater than zero. */
  inStock: boolean;
  createdAt: string;
  updatedAt: string;
}

/** Pagination metadata returned alongside every catalogue page. */
export interface CatalogPagination {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

/** The filters that were actually applied to a catalogue request. */
export interface CatalogFilters {
  search: string | null;
  category: MedicineCategory | null;
  availability: CatalogAvailability;
  sort: CatalogSort;
}

/** Payload of GET /api/medicines. */
export interface CatalogPayload {
  medicines: Medicine[];
  pagination: CatalogPagination;
  filters: CatalogFilters;
}

/** A category together with the number of active medicines it holds. */
export interface MedicineCategorySummary {
  slug: MedicineCategory;
  label: string;
  count: number;
}

/** Payload of GET /api/medicines/categories. */
export interface CategoryListPayload {
  categories: MedicineCategorySummary[];
  total: number;
}

/** Raw catalogue query parameters as they travel over HTTP. */
export interface CatalogQueryParams {
  search?: string;
  /** null means "no category filter". */
  category?: MedicineCategory | null;
  availability?: CatalogAvailability;
  sort?: CatalogSort;
  page?: number;
  limit?: number;
}

/** A catalogue query after normalisation — every field is resolved. */
export interface NormalizedCatalogQuery {
  search: string;
  category: MedicineCategory | null;
  availability: CatalogAvailability;
  sort: CatalogSort;
  page: number;
  limit: number;
}
