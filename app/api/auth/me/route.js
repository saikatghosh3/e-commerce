import connectDB from '@/lib/db';
import User from '@/models/User';
import { getAuthPayload, authErrorResponse } from '@/lib/auth';

export async function GET(request) {
  try {
    const auth = getAuthPayload(request);
    if (!auth.ok) return authErrorResponse(auth);

    await connectDB();

    const user = await User.findById(auth.payload.userId).select('-password');

    if (!user) {
      return Response.json(
        { success: false, message: 'User not found' },
        { status: 404 }
      );
    }

    return Response.json(
      {
        success: true,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          address: user.address,
          role: user.role,
          avatar: user.avatar,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Auth me error:', error);
    return Response.json(
      { success: false, message: 'Not authenticated' },
      { status: 401 }
    );
  }
}
