import { PaginationMeta } from '../types';

/**
 * Slices a list only when pagination query parameters are supplied;
 * omits slicing for legacy callers to preserve full backward compatibility.
 */
export function paginateList<T>(
  items: T[],
  rawPage?: unknown,
  rawLimit?: unknown
): { items: T[]; pagination: PaginationMeta } {
  const total = items.length;
  const hasPage = rawPage !== undefined && rawPage !== '';
  const hasLimit = rawLimit !== undefined && rawLimit !== '';

  if (!hasPage && !hasLimit) {
    return {
      items,
      pagination: {
        page: 1,
        limit: total > 0 ? total : 10,
        total,
        totalPages: 1
      }
    };
  }

  const parsedLimit = Number(rawLimit);
  const limit = Number.isFinite(parsedLimit) && parsedLimit >= 1 ? Math.min(100, Math.floor(parsedLimit)) : 10;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const parsedPage = Number(rawPage);
  const page = Number.isFinite(parsedPage) && parsedPage >= 1 ? Math.min(totalPages, Math.floor(parsedPage)) : 1;

  const start = (page - 1) * limit;
  return {
    items: items.slice(start, start + limit),
    pagination: {
      page,
      limit,
      total,
      totalPages
    }
  };
}
