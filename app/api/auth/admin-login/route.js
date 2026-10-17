import connectDB from '@/lib/db';
import User from '@/models/User';
import { signAuthToken } from '@/lib/auth';
import { rateLimit, getClientIp, tooManyResponse } from '@/lib/rate-limit';
import { loginSchema, validate, validationResponse } from '@/lib/validate';

const ADMIN_EMAIL = 'admin@gmail.com';
const DEFAULT_ADMIN_PASSWORD = 'Admin@123456';

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const limited = rateLimit({ key: `admin-login:${ip}`, limit: 5, windowMs: 15 * 60 * 1000 });
    if (!limited.ok) return tooManyResponse(limited);

    let body;
    try {
      body = await request.json();
    } catch {
      return validationResponse('Invalid request body');
    }

    const parsed = validate(loginSchema, body);
    if (!parsed.ok) return validationResponse(parsed.message);

    const normalizedEmail = parsed.data.email.toLowerCase();
    const { password } = parsed.data;

    await connectDB();

    if (normalizedEmail !== ADMIN_EMAIL) {
      return Response.json(
        { success: false, message: 'ভুল ইমেইল বা পাসওয়ার্ড' },
        { status: 401 }
      );
    }

    let user = await User.findOne({ email: ADMIN_EMAIL });

    if (!user) {
      user = new User({
        name: 'Admin',
        email: ADMIN_EMAIL,
        password: DEFAULT_ADMIN_PASSWORD,
        role: 'admin',
        phone: '',
        isActive: true,
      });
      await user.save();
    } else if (user.role !== 'admin') {
      user.role = 'admin';
      await user.save();
    }

    const passwordMatches = await user.matchPassword(password);
    if (!passwordMatches) {
      return Response.json(
        { success: false, message: 'ভুল ইমেইল বা পাসওয়ার্ড' },
        { status: 401 }
      );
    }

    const token = signAuthToken(
      { userId: user._id.toString(), email: user.email, role: 'admin' },
      '7d'
    );

    return Response.json(
      {
        success: true,
        message: 'অ্যাডমিন লগইন সফল হয়েছে',
        token,
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: 'admin',
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Admin login error:', error);
    return Response.json(
      { success: false, message: 'কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।' },
      { status: 500 }
    );
  }
}
