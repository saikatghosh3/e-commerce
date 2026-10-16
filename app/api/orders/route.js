import connectDB from '@/lib/db';
import Order from '@/models/Order';
import { CI_COLLATION, prefixPattern } from '@/lib/search';

export async function GET(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page')) || 1;
    const limit = parseInt(searchParams.get('limit')) || 20;
    const search = searchParams.get('search')?.trim();
    const orderStatus = searchParams.get('orderStatus');
    const paymentStatus = searchParams.get('paymentStatus');

    const query = {};

    if (orderStatus && orderStatus !== 'all') {
      query.orderStatus = orderStatus;
    }

    if (paymentStatus && paymentStatus !== 'all') {
      query.paymentStatus = paymentStatus;
    }

    if (search) {
      const pattern = { $regex: prefixPattern(search) };
      query.$or = [
        { orderNumber: pattern },
        { 'shippingAddress.name': pattern },
        { 'shippingAddress.email': pattern },
        { 'shippingAddress.phone': pattern },
      ];
    }

    const skip = (page - 1) * limit;
    let findQuery = Order.find(query)
      .sort({ createdAt: -1 })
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
    console.error('Error fetching orders:', error);
    return Response.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}
