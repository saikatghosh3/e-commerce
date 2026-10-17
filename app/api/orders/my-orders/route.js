import connectDB from '@/lib/db';
import Order from '@/models/Order';
import { getAuthPayload, authErrorResponse } from '@/lib/auth';
import { ObjectId } from 'mongodb';

export async function GET(request) {
  try {
    const auth = getAuthPayload(request);
    if (!auth.ok) return authErrorResponse(auth);

    await connectDB();

    const orders = await Order.find({ userId: new ObjectId(auth.payload.userId) })
      .sort({ createdAt: -1 });

    return Response.json({ success: true, orders }, { status: 200 });
  } catch (error) {
    console.error('My orders error:', error);
    return Response.json(
      { success: false, message: 'Failed to load orders' },
      { status: 500 }
    );
  }
}
