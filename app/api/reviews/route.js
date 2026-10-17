import connectDB from '@/lib/db';
import Product from '@/models/Product';
import { invalidateProducts } from '@/lib/cache';
import { CI_COLLATION, prefixPattern } from '@/lib/search';
import { NextResponse } from 'next/server';
import { rateLimit, getClientIp, tooManyResponse } from '@/lib/rate-limit';
import { reviewSchema, validate, validationResponse } from '@/lib/validate';

export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get('productId');
    const approved = searchParams.get('approved');
    const search = searchParams.get('search');
    const page = parseInt(searchParams.get('page')) || 1;
    const limit = parseInt(searchParams.get('limit')) || 20;
    const skip = (page - 1) * limit;

    let pipeline = [];

    if (productId) {
      pipeline.push({ $match: { _id: new (await import('mongoose')).Types.ObjectId(productId) } });
    }

    pipeline.push({ $unwind: '$reviews' });

    if (approved !== null && approved !== undefined) {
      const isApproved = approved === 'true';
      pipeline.push({ $match: { 'reviews.approved': isApproved } });
    }

    if (search) {
      const pattern = { $regex: prefixPattern(search) };
      pipeline.push({
        $match: {
          $or: [
            { 'reviews.user': pattern },
            { 'reviews.comment': pattern },
          ],
        },
      });
    }

    const countPipeline = [...pipeline, { $count: 'total' }];
    let countAgg = Product.aggregate(countPipeline);
    if (search) countAgg = countAgg.collation(CI_COLLATION);
    const countResult = await countAgg;
    const total = countResult[0]?.total || 0;

    pipeline.push(
      { $sort: { 'reviews.date': -1 } },
      { $skip: skip },
      { $limit: limit },
      {
        $project: {
          _id: 0,
          reviewId: '$reviews._id',
          productId: '$_id',
          productName: '$name',
          productImage: '$image',
          user: '$reviews.user',
          rating: '$reviews.rating',
          comment: '$reviews.comment',
          date: '$reviews.date',
          approved: '$reviews.approved',
        },
      }
    );

    let reviewsAgg = Product.aggregate(pipeline);
    if (search) reviewsAgg = reviewsAgg.collation(CI_COLLATION);
    const reviews = await reviewsAgg;

    return NextResponse.json({
      success: true,
      reviews,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const limited = rateLimit({ key: `review:${getClientIp(request)}`, limit: 10, windowMs: 60 * 60 * 1000 });
    if (!limited.ok) return tooManyResponse(limited);

    await connectDB();
    let body;
    try {
      body = await request.json();
    } catch {
      return validationResponse('Invalid request body');
    }

    const parsed = validate(reviewSchema, body);
    if (!parsed.ok) return validationResponse(parsed.message);

    const { productId, user, rating, comment } = parsed.data;

    const product = await Product.findById(productId);
    if (!product) {
      return NextResponse.json({ success: false, message: 'Product not found' }, { status: 404 });
    }

    product.reviews.push({
      user,
      rating: Number(rating),
      comment,
      date: new Date(),
      approved: true,
    });

    const ratings = product.reviews
      .filter((r) => r.approved)
      .map((r) => Number(r.rating) || 0)
      .filter((r) => r > 0);
    product.rating =
      ratings.length > 0
        ? ratings.reduce((sum, r) => sum + r, 0) / ratings.length
        : 0;

    await product.save();
    invalidateProducts();

    return NextResponse.json(
      { success: true, message: 'Review added successfully', product },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
