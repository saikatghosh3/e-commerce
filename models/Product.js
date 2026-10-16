import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    discount: {
      type: Number,
      default: 0,
    },
    image: {
      type: String,
      required: true,
    },
    images: [
      {
        type: String,
      },
    ],
    category: {
      type: String,
      required: true,
    },
    subCategory: {
      type: String,
      default: '',
      trim: true,
    },
    stock: {
      type: Number,
      required: true,
      default: 0,
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviews: [
      {
        user: String,
        rating: Number,
        comment: String,
        date: {
          type: Date,
          default: Date.now,
        },
        approved: {
          type: Boolean,
          default: false,
        },
      },
    ],
    sku: {
      type: String,
      unique: true,
      required: true,
    },
    tags: [String],
    featured: {
      type: Boolean,
      default: false,
    },
    bestSelling: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Case-insensitive prefix-search index (used with CI_COLLATION queries).
productSchema.index(
  { name: 1 },
  { collation: { locale: 'en', strength: 2 } }
);
productSchema.index({ category: 1 });
productSchema.index({ createdAt: -1 });

export default mongoose.models.Product || mongoose.model('Product', productSchema);
