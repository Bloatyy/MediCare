import { REVIEW_ROUTES } from '@medicare/shared';
import type {
  CreateReviewInput,
  CustomerReview,
  ReviewListPayload,
  ReviewPayload,
} from '@medicare/shared';

import { apiRequest } from './apiClient';
import { csrfRequest } from './auth';

/** The newest customer reviews; readable without a session. */
export async function listReviews(signal?: AbortSignal): Promise<CustomerReview[]> {
  const response = await apiRequest<ReviewListPayload>(
    REVIEW_ROUTES.collection,
    signal ? { signal } : {},
  );

  return response.data.reviews;
}

/**
 * Writes (or replaces) the review of the signed-in customer. The author is
 * taken from the session by the API, so the body carries the review only.
 */
export async function submitReview(input: CreateReviewInput): Promise<CustomerReview> {
  const data = await csrfRequest<ReviewPayload>(REVIEW_ROUTES.collection, {
    method: 'POST',
    body: JSON.stringify(input),
  });

  return data.review;
}
