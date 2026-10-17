import connectDB from '@/lib/db';
import Order from '@/models/Order';
import { getAuthPayload, authErrorResponse } from '@/lib/auth';
import { rateLimit, tooManyResponse } from '@/lib/rate-limit';
import { orderRequestSchema, validate, validationResponse } from '@/lib/validate';
import { ObjectId } from 'mongodb';

export async function POST(request) {
  try {
    const auth = getAuthPayload(request);
    if (!auth.ok) return authErrorResponse(auth);

    const limited = rateLimit({ key: `cancel:${auth.payload.userId}`, limit: 10, windowMs: 60 * 60 * 1000 });
    if (!limited.ok) return tooManyResponse(limited);

    let body;
    try {
      body = await request.json();
    } catch {
      return validationResponse('Invalid request body');
    }

    const parsed = validate(orderRequestSchema, body);
    if (!parsed.ok) return validationResponse(parsed.message);

    const { orderId, reason } = parsed.data;

    await connectDB();

    const order = await Order.findOne({
      _id: new ObjectId(orderId),
      userId: new ObjectId(auth.payload.userId),
    });

    if (!order) {
      return Response.json(
        { success: false, message: 'Order not found' },
        { status: 404 }
      );
    }

    if (order.orderStatus !== 'pending' && order.orderStatus !== 'processing') {
      return Response.json(
        { success: false, message: 'Order cannot be cancelled at this stage' },
        { status: 400 }
      );
    }

    order.cancelRequested = true;
    order.cancelReason = reason;
    order.cancelDate = new Date();
    order.orderStatus = 'cancelled';

    await order.save();

    return Response.json(
      { success: true, message: 'Order cancelled successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Cancel order error:', error);
    return Response.json(
      { success: false, message: 'Failed to cancel order' },
      { status: 500 }
    );
  }
}
