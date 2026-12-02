/**
 * A review written by a signed-in customer.
 *
 * The author is shown as a short display name (first name and the initial
 * of the last name), never with an email or an account id.
 */
export interface CustomerReview {
  id: string;
  authorName: string;
  /** Whole stars from REVIEW_LIMITS.MIN_RATING to REVIEW_LIMITS.MAX_RATING. */
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

/** Body of POST /api/reviews. */
export interface CreateReviewInput {
  rating: number;
  comment: string;
}

/** Payload of GET /api/reviews. */
export interface ReviewListPayload {
  reviews: CustomerReview[];
}

/** Payload of POST /api/reviews. */
export interface ReviewPayload {
  review: CustomerReview;
}
