import connectDB from '@/lib/db';
import User from '@/models/User';
import { CI_COLLATION, prefixSearchOr } from '@/lib/search';
import { requireAdmin } from '@/lib/auth';

export async function GET(request) {
  try {
    const auth = requireAdmin(request);
    if (!auth.ok) {
      return Response.json({ success: false, message: auth.message }, { status: auth.status });
    }

    await connectDB();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page')) || 1;
    const limit = parseInt(searchParams.get('limit')) || 20;
    const search = searchParams.get('search') || '';
    const skip = (page - 1) * limit;

    let query = {};
    if (search) {
      query = prefixSearchOr(search, ['name', 'email', 'phone']);
    }

    const total = await User.countDocuments(
      query,
      search ? { collation: CI_COLLATION } : undefined
    );
    let findQuery = User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    if (search) findQuery = findQuery.collation(CI_COLLATION);
    const users = await findQuery;

    return Response.json({
      success: true,
      users,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    return Response.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}
