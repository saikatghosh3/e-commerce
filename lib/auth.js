import jwt from 'jsonwebtoken';

/**
 * Sign a JWT with the app secret. Throws if JWT_SECRET is missing so
 * misconfiguration fails loudly instead of issuing unsigned tokens.
 */
export function signAuthToken(payload, expiresIn = '7d') {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not configured');
  }
  return jwt.sign(payload, secret, { expiresIn });
}

/**
 * Extract and verify the Bearer token from a Request.
 * @returns {{ ok: true, payload: jwt.JwtPayload } | { ok: false, status: number, message: string }}
 */
export function getAuthPayload(request) {
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { ok: false, status: 401, message: 'Not authenticated' };
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return { ok: false, status: 401, message: 'Not authenticated' };
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return { ok: false, status: 500, message: 'Server configuration error' };
  }

  try {
    const payload = jwt.verify(token, secret);
    return { ok: true, payload };
  } catch {
    return {
      ok: false,
      status: 401,
      message: 'Invalid or expired token. Please login again.',
    };
  }
}

/** Build the standard 401/403 Response for a failed getAuthPayload result. */
export function authErrorResponse(auth) {
  return Response.json(
    { success: false, message: auth.message },
    { status: auth.status }
  );
}

/** Returns the verified payload if the caller is an admin, else a Response to return. */
export function requireAdmin(request) {
  const auth = getAuthPayload(request);
  if (!auth.ok) return auth;
  if (auth.payload.role !== 'admin') {
    return {
      ok: false,
      status: 403,
      message: 'Admin access required',
    };
  }
  return auth;
}
