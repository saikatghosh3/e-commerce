import connectDB from '@/lib/db';
import User from '@/models/User';
import jwt from 'jsonwebtoken';

const ADMIN_EMAIL = 'admin@gmail.com';
const DEFAULT_ADMIN_PASSWORD = 'Admin@123456';

export async function POST(request) {
  try {
    await connectDB();

    const { email, password } = await request.json();

    if (!email || !password) {
      return Response.json(
        { success: false, message: 'ইমেইল এবং পাসওয়ার্ড দুটোই প্রয়োজন' },
        { status: 400 }
      );
    }

    const normalizedEmail = email.toLowerCase().trim();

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

    const token = jwt.sign(
      { userId: user._id.toString(), email: user.email, role: 'admin' },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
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
    return Response.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}
