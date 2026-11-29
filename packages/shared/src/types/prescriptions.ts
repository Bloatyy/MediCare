import type {
  PrescriptionFileType,
  PrescriptionReviewDecision,
  PrescriptionStatus,
} from '../constants/prescriptions.js';

/**
 * Public, client-safe representation of a prescription.
 *
 * The private storage identifier is deliberately absent: it is an internal
 * handle and must never travel to a browser.
 */
export interface Prescription {
  id: string;
  /** Id of the customer who uploaded the prescription. */
  userId: string;
  /** Name of the uploaded file as the customer saw it on their device. */
  originalFileName: string;
  /** MIME type the server validated the file against. */
  mimeType: PrescriptionFileType;
  /** Size of the stored document in bytes. */
  fileSize: number;
  status: PrescriptionStatus;
  /** Id of the reviewer, or null while the prescription is still pending. */
  reviewedBy: string | null;
  /** Name of the reviewer, or null while the prescription is still pending. */
  reviewedByName: string | null;
  /** Moment the prescription was reviewed, or null while it is pending. */
  reviewedAt: string | null;
  /** Reason the pharmacist gave, or null when the prescription was approved. */
  rejectionReason: string | null;
  /** Id of the prescription this one replaces, or null for a first upload. */
  replacesPrescriptionId: string | null;
  /** The complete audit trail of the review decisions. */
  reviews: PrescriptionReview[];
  createdAt: string;
  updatedAt: string;
}

/** One recorded review decision. */
export interface PrescriptionReview {
  /** The decision that was taken. */
  decision: PrescriptionReviewDecision;
  /** Id of the reviewer. */
  reviewedBy: string;
  /** Name of the reviewer. */
  reviewedByName: string;
  /** Moment the decision was taken. */
  reviewedAt: string;
  /** Reason for a rejection; always null for an approval. */
  rejectionReason: string | null;
}

/** The customer details a pharmacist needs to review a prescription. */
export interface PrescriptionCustomer {
  id: string;
  name: string;
  email: string;
  phone: string | null;
}

/** A prescription as it is shown in the review queue. */
export interface PrescriptionQueueItem extends Prescription {
  customer: PrescriptionCustomer;
}

/** Pagination metadata returned alongside every prescription page. */
export interface PrescriptionPagination {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

/** The filters that were actually applied to a prescription request. */
export interface PrescriptionFilters {
  /** null means every status. */
  status: PrescriptionStatus | null;
}

/** Payload of GET /api/prescriptions/me. */
export interface PrescriptionListPayload {
  prescriptions: Prescription[];
  pagination: PrescriptionPagination;
  filters: PrescriptionFilters;
}

/** Payload of GET /api/pharmacist/prescriptions. */
export interface PrescriptionQueuePayload {
  prescriptions: PrescriptionQueueItem[];
  pagination: PrescriptionPagination;
  filters: PrescriptionFilters;
  /** Number of pending prescriptions, independent of the current filter. */
  pendingCount: number;
}

/** Payload of every endpoint that returns a single prescription. */
export interface PrescriptionDetailPayload {
  prescription: Prescription;
  /** Present when the caller is a reviewer; null for a customer. */
  customer: PrescriptionCustomer | null;
}

/** Payload of the upload endpoint. */
export interface PrescriptionUploadPayload {
  prescription: Prescription;
}

/** The body of a review request. */
export interface PrescriptionReviewInput {
  decision: PrescriptionReviewDecision;
  /** Required when the decision is a rejection. */
  rejectionReason?: string;
}

/** Raw prescription query parameters as they travel over HTTP. */
export interface PrescriptionQueryParams {
  status?: PrescriptionStatus | null;
  page?: number;
  limit?: number;
}
