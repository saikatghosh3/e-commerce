import connectDB from '@/lib/db';
import User from '@/models/User';
import { getAuthPayload, authErrorResponse } from '@/lib/auth';
import { rateLimit, getClientIp, tooManyResponse } from '@/lib/rate-limit';
import { updateProfileSchema, validate, validationResponse } from '@/lib/validate';

export async function PUT(request) {
  try {
    const auth = getAuthPayload(request);
    if (!auth.ok) return authErrorResponse(auth);

    const ip = getClientIp(request);
    const limited = rateLimit({ key: `update-profile:${auth.payload.userId || ip}`, limit: 30, windowMs: 60 * 60 * 1000 });
    if (!limited.ok) return tooManyResponse(limited);

    let body;
    try {
      body = await request.json();
    } catch {
      return validationResponse('Invalid request body');
    }

    const parsed = validate(updateProfileSchema, body);
    if (!parsed.ok) return validationResponse(parsed.message);

    await connectDB();

    const updates = {};
    if (parsed.data.name !== undefined) updates.name = parsed.data.name;
    if (parsed.data.phone !== undefined) updates.phone = parsed.data.phone;
    if (parsed.data.address !== undefined) updates.address = parsed.data.address;
    if (parsed.data.avatar !== undefined) updates.avatar = parsed.data.avatar;

    const user = await User.findByIdAndUpdate(auth.payload.userId, updates, {
      new: true,
      runValidators: true,
    }).select('-password');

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
    console.error('Update profile error:', error);
    return Response.json(
      { success: false, message: 'Something went wrong. Please try again.' },
      { status: 500 }
    );
  }
}
