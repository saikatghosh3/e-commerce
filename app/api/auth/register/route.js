import connectDB from '@/lib/db';
import User from '@/models/User';
import { signAuthToken } from '@/lib/auth';
import { rateLimit, getClientIp, tooManyResponse } from '@/lib/rate-limit';
import { registerSchema, validate, validationResponse } from '@/lib/validate';

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const limited = rateLimit({ key: `register:${ip}`, limit: 3, windowMs: 60 * 60 * 1000 });
    if (!limited.ok) return tooManyResponse(limited);

    let body;
    try {
      body = await request.json();
    } catch {
      return validationResponse('Invalid request body');
    }

    const parsed = validate(registerSchema, body);
    if (!parsed.ok) return validationResponse(parsed.message);

    const name = parsed.data.name;
    const email = parsed.data.email.toLowerCase();
    const { password } = parsed.data;

    await connectDB();

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return Response.json(
        { success: false, message: 'Email already registered' },
        { status: 400 }
      );
    }

    const user = new User({
      name,
      email,
      password,
    });

    await user.save();

    const token = signAuthToken(
      { userId: user._id, email: user.email, role: user.role },
      '7d'
    );

    return Response.json(
      {
        success: true,
        message: 'User registered successfully',
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Registration error:', error);
    return Response.json(
      { success: false, message: 'Something went wrong. Please try again.' },
      { status: 500 }
    );
  }
}
