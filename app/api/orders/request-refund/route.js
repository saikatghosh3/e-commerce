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

    const limited = rateLimit({ key: `refund:${auth.payload.userId}`, limit: 10, windowMs: 60 * 60 * 1000 });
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

    if (order.orderStatus !== 'delivered') {
      return Response.json(
        { success: false, message: 'Only delivered orders can be refunded' },
        { status: 400 }
      );
    }

    if (order.refundStatus === 'requested') {
      return Response.json(
        { success: false, message: 'Refund already requested' },
        { status: 400 }
      );
    }

    if (order.refundStatus === 'approved') {
      return Response.json(
        { success: false, message: 'Refund already approved' },
        { status: 400 }
      );
    }

    order.refundRequested = true;
    order.refundReason = reason;
    order.refundStatus = 'requested';
    order.refundDate = new Date();

    await order.save();

    return Response.json(
      { success: true, message: 'Refund request submitted successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Refund request error:', error);
    return Response.json(
      { success: false, message: 'Failed to submit refund request' },
      { status: 500 }
    );
  }
}
