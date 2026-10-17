import connectDB from '@/lib/db';
import Order from '@/models/Order';
import { requireAdmin } from '@/lib/auth';
import { rateLimit, tooManyResponse } from '@/lib/rate-limit';
import { ObjectId } from 'mongodb';

export async function PUT(request, { params }) {
  try {
    const auth = requireAdmin(request);
    if (!auth.ok) {
      return Response.json({ success: false, message: auth.message }, { status: auth.status });
    }

    const limited = rateLimit({ key: `refund-action:${auth.payload.userId}`, limit: 60, windowMs: 60 * 1000 });
    if (!limited.ok) return tooManyResponse(limited);

    await connectDB();

    const { id } = await params;

    if (!ObjectId.isValid(id)) {
      return Response.json(
        { success: false, message: 'Invalid order ID' },
        { status: 400 }
      );
    }

    const { action, note } = await request.json();

    if (!action || !['approve', 'reject'].includes(action)) {
      return Response.json(
        { success: false, message: 'Action must be approve or reject' },
        { status: 400 }
      );
    }

    if (note !== undefined && (typeof note !== 'string' || note.length > 500)) {
      return Response.json(
        { success: false, message: 'Note must be a string of at most 500 characters' },
        { status: 400 }
      );
    }

    const order = await Order.findById(id);

    if (!order) {
      return Response.json(
        { success: false, message: 'Order not found' },
        { status: 404 }
      );
    }

    if (action === 'approve') {
      order.refundStatus = 'approved';
      order.paymentStatus = 'refunded';
      order.refundNote = note || 'Refund approved';
    } else {
      order.refundStatus = 'rejected';
      order.refundNote = note || 'Refund rejected';
    }

    await order.save();

    return Response.json(
      { success: true, order, message: `Refund ${action === 'approve' ? 'approved' : 'rejected'} successfully` },
      { status: 200 }
    );
  } catch (error) {
    console.error('Refund action error:', error);
    return Response.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}
