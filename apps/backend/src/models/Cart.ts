import mongoose, { Schema, model } from 'mongoose';
import type { Model, Types } from 'mongoose';

import { CART_LIMITS } from '@medicare/shared';

/**
 * One line of the cart.
 *
 * The line stores the medicine and the quantity only. Every price, the name
 * and the stock are read from the catalogue when the cart is served, so a
 * client can never smuggle a price into the cart.
 */
export interface CartItemRecord {
  medicineId: Types.ObjectId;
  quantity: number;
  /** When the medicine was added to the cart. */
  addedAt: Date;
  /** When the quantity was changed the last time. */
  updatedAt: Date;
}

/** Shape of a cart document as it is stored in MongoDB. */
export interface CartRecord {
  /** The customer who owns the cart. */
  userId: Types.ObjectId;
  items: CartItemRecord[];
  createdAt: Date;
  updatedAt: Date;
}

const cartItemSchema = new Schema<CartItemRecord>(
  {
    medicineId: {
      type: Schema.Types.ObjectId,
      ref: 'Medicine',
      required: [true, 'The medicine of a cart line is required'],
    },
    quantity: {
      type: Number,
      required: [true, 'The quantity of a cart line is required'],
      min: [1, 'The quantity of a cart line must be at least 1'],
      max: [
        CART_LIMITS.MAX_ITEM_QUANTITY,
        'The quantity of a cart line must be ' + CART_LIMITS.MAX_ITEM_QUANTITY + ' or lower',
      ],
      validate: {
        validator: (value: number) => Number.isInteger(value),
        message: 'The quantity of a cart line must be a whole number',
      },
    },
    addedAt: {
      type: Date,
      required: true,
      default: (): Date => new Date(),
    },
    updatedAt: {
      type: Date,
      required: true,
      default: (): Date => new Date(),
    },
  },
  { _id: false },
);

const cartSchema = new Schema<CartRecord>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'The owner of the cart is required'],
    },
    items: {
      type: [cartItemSchema],
      default: [],
    },
  },
  {
    timestamps: true,
    versionKey: false,
    collection: 'carts',
  },
);

/**
 * One cart per customer.
 *
 * The unique index is what stops two carts of the same account; the service
 * layer always addresses the cart through the id of the session.
 */
cartSchema.index({ userId: 1 }, { unique: true, name: 'cart_user_unique' });

export type CartModel = Model<CartRecord>;

/**
 * The registered model.
 *
 * Re-using an already compiled model keeps hot reloads and repeated test
 * imports from triggering a Mongoose OverwriteModelError.
 */
export const Cart: CartModel =
  (mongoose.models.Cart as CartModel | undefined) ?? model<CartRecord>('Cart', cartSchema);
