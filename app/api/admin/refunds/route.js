import connectDB from '@/lib/db';
import Order from '@/models/Order';
import jwt from 'jsonwebtoken';
import { CI_COLLATION, prefixSearchOr } from '@/lib/search';

function getTokenFromHeader(request) {
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  return authHeader.split(' ')[1];
}

export async function GET(request) {
  try {
    await connectDB();

    const token = getTokenFromHeader(request);
    if (!token) {
      return Response.json(
        { success: false, message: 'Not authenticated' },
        { status: 401 }
      );
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== 'admin') {
      return Response.json(
        { success: false, message: 'Access denied' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get('page')) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit')) || 20));
    const search = searchParams.get('search')?.trim();

    const query = {
      $or: [
        { refundStatus: { $in: ['requested', 'approved', 'rejected'] } },
        { cancelRequested: true },
      ],
    };

    if (search) {
      query.$and = [
        prefixSearchOr(search, [
          'orderNumber',
          'shippingAddress.name',
          'shippingAddress.email',
        ]),
      ];
    }

    const skip = (page - 1) * limit;
    let findQuery = Order.find(query)
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limit);
    if (search) findQuery = findQuery.collation(CI_COLLATION);

    const [orders, total] = await Promise.all([
      findQuery,
      Order.countDocuments(query, search ? { collation: CI_COLLATION } : undefined),
    ]);

    return Response.json(
      {
        success: true,
        orders,
        pagination: {
          total,
          pages: Math.ceil(total / limit),
          currentPage: page,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Admin refunds error:', error);
    return Response.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}
