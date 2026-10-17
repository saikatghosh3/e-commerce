import connectDB from '@/lib/db';
import User from '@/models/User';
import { signAuthToken } from '@/lib/auth';
import { rateLimit, getClientIp, tooManyResponse } from '@/lib/rate-limit';
import { loginSchema, validate, validationResponse } from '@/lib/validate';

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const limited = rateLimit({ key: `login:${ip}`, limit: 5, windowMs: 15 * 60 * 1000 });
    if (!limited.ok) return tooManyResponse(limited);

    let body;
    try {
      body = await request.json();
    } catch {
      return validationResponse('Invalid request body');
    }

    const parsed = validate(loginSchema, body);
    if (!parsed.ok) return validationResponse(parsed.message);

    const email = parsed.data.email.toLowerCase();
    const { password } = parsed.data;

    await connectDB();

    const user = await User.findOne({ email });

    if (!user) {
      return Response.json(
        { success: false, message: 'Invalid credentials' },
        { status: 401 }
      );
    }

    const isPasswordValid = await user.matchPassword(password);

    if (!isPasswordValid) {
      return Response.json(
        { success: false, message: 'Invalid credentials' },
        { status: 401 }
      );
    }

    if (user.role === 'admin') {
      return Response.json(
        { success: false, message: 'এই অ্যাকাউন্ট অ্যাডমিন অ্যাকাউন্ট। অ্যাডমিন প্যানেলে লগইন করুন।' },
        { status: 403 }
      );
    }

    const token = signAuthToken(
      { userId: user._id, email: user.email, role: user.role },
      '7d'
    );

    return Response.json(
      {
        success: true,
        message: 'Login successful',
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Login error:', error);
    return Response.json(
      { success: false, message: 'Something went wrong. Please try again.' },
      { status: 500 }
    );
  }
}
