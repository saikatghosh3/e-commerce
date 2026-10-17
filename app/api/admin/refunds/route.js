import connectDB from '@/lib/db';
import Order from '@/models/Order';
import { requireAdmin } from '@/lib/auth';
import { CI_COLLATION, prefixSearchOr } from '@/lib/search';

export async function GET(request) {
  try {
    const auth = requireAdmin(request);
    if (!auth.ok) {
      return Response.json({ success: false, message: auth.message }, { status: auth.status });
    }

    await connectDB();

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
