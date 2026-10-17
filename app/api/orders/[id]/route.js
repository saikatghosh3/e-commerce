import connectDB from '@/lib/db';
import Order from '@/models/Order';
import { ObjectId } from 'mongodb';
import { getAuthPayload, authErrorResponse, requireAdmin } from '@/lib/auth';

const editableFields = [
  'orderStatus',
  'paymentStatus',
  'transactionId',
  'notes',
  'shippingAddress',
];

export async function GET(request, { params }) {
  try {
    const auth = getAuthPayload(request);
    if (!auth.ok) return authErrorResponse(auth);

    await connectDB();

    const { id } = await params;

    if (!ObjectId.isValid(id)) {
      return Response.json(
        { success: false, message: 'Invalid order ID' },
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

    const isAdmin = auth.payload.role === 'admin';
    const isOwner = order.userId && order.userId.toString() === String(auth.payload.userId);
    if (!isAdmin && !isOwner) {
      return Response.json(
        { success: false, message: 'Access denied' },
        { status: 403 }
      );
    }

    return Response.json({ success: true, order }, { status: 200 });
  } catch (error) {
    console.error('Error fetching order:', error);
    return Response.json(
      { success: false, message: 'Failed to load order' },
      { status: 500 }
    );
  }
}

export async function PUT(request, { params }) {
  try {
    const auth = requireAdmin(request);
    if (!auth.ok) {
      return Response.json({ success: false, message: auth.message }, { status: auth.status });
    }

    await connectDB();

    const { id } = await params;
    const body = await request.json();

    if (!ObjectId.isValid(id)) {
      return Response.json(
        { success: false, message: 'Invalid order ID' },
        { status: 400 }
      );
    }

    const updates = {};

    editableFields.forEach((field) => {
      if (body[field] !== undefined) {
        updates[field] = body[field];
      }
    });

    const order = await Order.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!order) {
      return Response.json(
        { success: false, message: 'Order not found' },
        { status: 404 }
      );
    }

    return Response.json({ success: true, order }, { status: 200 });
  } catch (error) {
    console.error('Error updating order:', error);
    return Response.json(
      { success: false, message: 'Failed to update order' },
      { status: 400 }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    const auth = requireAdmin(request);
    if (!auth.ok) {
      return Response.json({ success: false, message: auth.message }, { status: auth.status });
    }

    await connectDB();

    const { id } = await params;

    if (!ObjectId.isValid(id)) {
      return Response.json(
        { success: false, message: 'Invalid order ID' },
        { status: 400 }
      );
    }

    const order = await Order.findByIdAndDelete(id);

    if (!order) {
      return Response.json(
        { success: false, message: 'Order not found' },
        { status: 404 }
      );
    }

    return Response.json(
      { success: true, message: 'Order deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error deleting order:', error);
    return Response.json(
      { success: false, message: 'Failed to delete order' },
      { status: 500 }
    );
  }
}
