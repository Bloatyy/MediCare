import mongoose, { Schema, model } from 'mongoose';
import type { Model, Types } from 'mongoose';

import { REVIEW_LIMITS } from '@medicare/shared';

/** Shape of a customer review as it is stored in MongoDB. */
export interface ReviewRecord {
  /** The customer who wrote the review. */
  userId: Types.ObjectId;
  /**
   * The display name at the time of writing ("Priya S."). It is stored so the
   * public list never has to join the users collection and never exposes
   * more of the account than this short name.
   */
  authorName: string;
  rating: number;
  comment: string;
  createdAt: Date;
  updatedAt: Date;
}

const reviewSchema = new Schema<ReviewRecord>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'The author of the review is required'],
    },
    authorName: {
      type: String,
      required: [true, 'The display name of the author is required'],
      trim: true,
      maxlength: 80,
    },
    rating: {
      type: Number,
      required: [true, 'The rating is required'],
      min: REVIEW_LIMITS.MIN_RATING,
      max: REVIEW_LIMITS.MAX_RATING,
      validate: {
        validator: (value: number) => Number.isInteger(value),
        message: 'The rating must be a whole number',
      },
    },
    comment: {
      type: String,
      required: [true, 'The review text is required'],
      trim: true,
      minlength: REVIEW_LIMITS.MIN_COMMENT_LENGTH,
      maxlength: REVIEW_LIMITS.MAX_COMMENT_LENGTH,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    collection: 'reviews',
  },
);

// One review per customer: writing again updates the existing review, which
// keeps a single account from flooding the home page.
reviewSchema.index({ userId: 1 }, { unique: true, name: 'review_user_unique' });
// The home page lists the newest reviews first.
reviewSchema.index({ createdAt: -1 }, { name: 'review_created_at' });

export type ReviewModel = Model<ReviewRecord>;

export const Review: ReviewModel =
  (mongoose.models.Review as ReviewModel | undefined) ??
  model<ReviewRecord>('Review', reviewSchema);
