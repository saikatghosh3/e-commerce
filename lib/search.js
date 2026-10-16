// Case-insensitive collation shared by search queries and their indexes.
// strength: 2 => case-insensitive (but accent-sensitive), so "^Rah" matches "rahim".
export const CI_COLLATION = { locale: 'en', strength: 2 };

// Escapes user input so it is treated as a literal string inside a $regex.
export function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Anchored (prefix) pattern. Index-backed (binary-search-like) unlike substring regex.
// Case-insensitivity comes from CI_COLLATION, not from the $options 'i' flag,
// because MongoDB only uses an index for anchored regex when the index is
// case-insensitive (collation-based) and the query specifies the same collation.
export function prefixPattern(term) {
  return `^${escapeRegExp(String(term).trim())}`;
}

// $or prefix-search clause across the given fields.
export function prefixSearchOr(term, fields) {
  const pattern = { $regex: prefixPattern(term) };
  return { $or: fields.map((field) => ({ [field]: pattern })) };
}
