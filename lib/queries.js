import { unstable_cache } from 'next/cache';
import connectDB from '@/lib/db';
import Product from '@/models/Product';
import SiteSetting from '@/models/SiteSetting';
import Category from '@/models/Category';
import Advertisement from '@/models/Advertisement';
import { escapeRegExp } from '@/lib/search';

export const CACHE_TAGS = {
  settings: 'site-settings',
  categories: 'categories',
  products: 'products',
  advertisements: 'advertisements',
};

// Every mutation route must call the matching revalidateTag so admin edits show
// up immediately instead of waiting out the revalidation window.

export async function getSiteSettings() {
  return unstable_cache(
    async () => {
      await connectDB();
      let settings = await SiteSetting.findOne().lean();
      if (!settings) {
        settings = (await SiteSetting.create({})).toObject();
      }
      return JSON.parse(JSON.stringify(settings));
    },
    ['site-settings'],
    { tags: [CACHE_TAGS.settings], revalidate: 3600 }
  )();
}

export async function getCategories() {
  return unstable_cache(
    async () => {
      await connectDB();

      // One-off bootstrap: only ever runs on a cache miss, not on every request
      const existingCount = await Category.countDocuments();
      if (existingCount === 0) {
        const productCategories = await Product.distinct('category', {
          category: { $nin: [null, ''] },
        });
        if (productCategories.length > 0) {
          await Category.insertMany(
            productCategories.map((name) => ({ name })),
            { ordered: false }
          ).catch(() => {});
        }
      }

      const categories = await Category.find({}).sort({ name: 1 }).lean();
      return JSON.parse(JSON.stringify(categories));
    },
    ['categories'],
    { tags: [CACHE_TAGS.categories], revalidate: 3600 }
  )();
}

// Admin jokhono category-r image set koro ni, tokhono public/images-er
// available image gulo diye slider live thake.
const DEFAULT_CATEGORY_IMAGES = [
  '/images/vegetables.jpg',
  '/images/softdrinks.jpg',
  '/images/Badam milk.jpg',
  '/images/top seling product .png',
  '/images/hero1.png',
  '/images/heo2.png',
];

export async function getFeaturedCategories(limit = 12) {
  return unstable_cache(
    async () => {
      await connectDB();

      const categories = await Category.find({ parent: null }).sort({ name: 1 }).limit(limit).lean();

      // Image na thakle first product-er image diye fallback, ta na thakle
      // placeholder category image. Slider-e kokhono blank tile dekhabe na.
      const topNames = categories.map((c) => c.name);
      const productImages = await Product.aggregate([
        { $match: { category: { $in: topNames } } },
        { $sort: { createdAt: -1 } },
        { $group: { _id: '$category', image: { $first: '$image' } } },
      ]);
      const imageByCategory = Object.fromEntries(
        productImages.filter((p) => p.image).map((p) => [p._id, p.image])
      );

      const list = categories.map((c, index) => ({
        _id: c._id,
        name: c.name,
        image:
          c.image ||
          imageByCategory[c.name] ||
          DEFAULT_CATEGORY_IMAGES[index % DEFAULT_CATEGORY_IMAGES.length],
        href: `/products?category=${encodeURIComponent(c.name)}`,
      }));

      return JSON.parse(JSON.stringify(list));
    },
    ['featured-categories', String(limit)],
    { tags: [CACHE_TAGS.categories, CACHE_TAGS.products], revalidate: 3600 }
  )();
}

export async function getFeaturedProducts(limit = 200) {
  return unstable_cache(
    async () => {
      await connectDB();
      const products = await Product.find({ featured: true })
        .sort({ createdAt: -1 })
        .limit(limit)
        .lean();
      return JSON.parse(JSON.stringify(products.filter((p) => p && p.price !== undefined)));
    },
    ['featured-products', String(limit)],
    { tags: [CACHE_TAGS.products], revalidate: 300 }
  )();
}

export async function getBestSellingProducts(limit = 8) {
  return unstable_cache(
    async () => {
      await connectDB();
      const products = await Product.find({ bestSelling: true })
        .sort({ createdAt: -1 })
        .limit(limit)
        .lean();
      return JSON.parse(JSON.stringify(products.filter((p) => p && p.price !== undefined)));
    },
    ['best-selling-products', String(limit)],
    { tags: [CACHE_TAGS.products], revalidate: 300 }
  )();
}

export async function getActiveAdvertisements() {
  return unstable_cache(
    async () => {
      await connectDB();
      const advertisements = await Advertisement.find({ active: true })
        .sort({ position: 1, displayOrder: 1, createdAt: -1 })
        .lean();
      return JSON.parse(JSON.stringify(advertisements));
    },
    ['active-advertisements'],
    { tags: [CACHE_TAGS.advertisements], revalidate: 300 }
  )();
}

export async function getProducts({
  category,
  subCategory,
  search,
  minPrice,
  maxPrice,
  featured,
  bestSelling,
  page = 1,
  limit = 12,
} = {}) {
  const key = JSON.stringify([category, subCategory, search, minPrice, maxPrice, featured, bestSelling, page, limit]);

  return unstable_cache(
    async () => {
      await connectDB();

      const query = {};
      if (category && category !== 'all') query.category = category;
      if (subCategory && subCategory !== 'all') query.subCategory = subCategory;
      if (search) query.name = { $regex: search, $options: 'i' };
      if (featured === 'true') query.featured = true;
      if (bestSelling === 'true') query.bestSelling = true;
      if (minPrice || maxPrice) {
        query.price = {};
        if (minPrice) query.price.$gte = Number(minPrice);
        if (maxPrice) query.price.$lte = Number(maxPrice);
      }

      const skip = (page - 1) * limit;
      const [products, total] = await Promise.all([
        Product.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
        Product.countDocuments(query),
      ]);

      return {
        products: JSON.parse(JSON.stringify(products)),
        pagination: {
          total,
          pages: Math.ceil(total / limit),
          currentPage: page,
        },
      };
    },
    ['products-list', key],
    { tags: [CACHE_TAGS.products, CACHE_TAGS.categories], revalidate: 300 }
  )();
}

// Search fallback (marketing): never show a dead end when a query matches
// nothing. Tries a relaxed word-by-word match first, then popular products.
// source tells the UI which story to tell: 'related' or 'popular'.
export async function getSearchSuggestions(search, limit = 8) {
  const words = String(search || '')
    .split(/\s+/)
    .map((w) => w.trim())
    .filter(Boolean)
    .slice(0, 5);
  const key = JSON.stringify([words, limit]);

  return unstable_cache(
    async () => {
      await connectDB();

      const toValid = (list) =>
        JSON.parse(JSON.stringify(list.filter((p) => p && p.price !== undefined)));

      // 1. Relaxed match: any word of the query against name OR category.
      if (words.length > 0) {
        const orClauses = [];
        for (const word of words) {
          const pattern = { $regex: escapeRegExp(word), $options: 'i' };
          orClauses.push({ name: pattern }, { category: pattern });
        }
        const relaxed = await Product.find({ $or: orClauses })
          .sort({ createdAt: -1 })
          .limit(limit)
          .lean();
        if (relaxed.length > 0) return { products: toValid(relaxed), source: 'related' };
      }

      // 2. Popularity fallback: best-selling + featured, then newest.
      const popular = await Product.find({ $or: [{ bestSelling: true }, { featured: true }] })
        .sort({ createdAt: -1 })
        .limit(limit)
        .lean();
      if (popular.length > 0) return { products: toValid(popular), source: 'popular' };

      const newest = await Product.find({}).sort({ createdAt: -1 }).limit(limit).lean();
      return { products: toValid(newest), source: 'popular' };
    },
    ['search-suggestions', key],
    { tags: [CACHE_TAGS.products, CACHE_TAGS.categories], revalidate: 300 }
  )();
}

export async function getProductById(id) {
  return unstable_cache(
    async () => {
      await connectDB();
      const product = await Product.findById(id).lean();
      if (!product) return null;
      return JSON.parse(JSON.stringify(product));
    },
    ['product-by-id', String(id)],
    { tags: [CACHE_TAGS.products], revalidate: 300 }
  )();
}

export async function getProductsByIds(ids) {
  const key = Array.isArray(ids) ? ids.join(',') : String(ids);

  return unstable_cache(
    async () => {
      await connectDB();
      const products = await Product.find({ _id: { $in: ids } }).lean();
      return JSON.parse(JSON.stringify(products));
    },
    ['products-by-ids', key],
    { tags: [CACHE_TAGS.products], revalidate: 300 }
  )();
}

export async function getRelatedProducts(category, excludeId, limit = 4) {
  return unstable_cache(
    async () => {
      await connectDB();
      const products = await Product.find({ category })
        .sort({ createdAt: -1 })
        .limit(limit)
        .lean();
      return JSON.parse(
        JSON.stringify(products.filter((p) => p._id.toString() !== excludeId.toString()))
      );
    },
    ['related-products', String(category), String(excludeId), String(limit)],
    { tags: [CACHE_TAGS.products], revalidate: 300 }
  )();
}
