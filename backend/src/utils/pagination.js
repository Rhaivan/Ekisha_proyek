export function parsePagination(query) {
    const page = Math.max(1, parseInt(query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(query.limit) || 20));
    const skip = (page -  1) * limit;
    return { page, limit, skip };
}

export function formatPagination(total, page, limit) {
    const totalPage = Math.ceil(total / limit);
    return {
        page,
        limit,
        total,
        totalPage,
        hasNext: page < totalPage,
        hasPres: page > 1,
    };
}

export function parseSorting(query, allowedFileds = ['createdAt']) {
    const sortBy = allowedFileds.includes(query.sortBy) ? query.sortBy : 'createdAt';
    const sortOrder = query.sortOrder === 'asc' ? 'asc' : 'desc';
    return { sortBy, sortOrder };
}

export function parseSearch(query, searchFields = []) {
  const search = query.search?.trim();
  if (!search || !searchFields.length) return {};
  
  return {
    OR: searchFields.map((field) => ({
      [field]: { contains: search, mode: 'insensitive' },
    })),
  };
}

export default {
  parsePagination,
  formatPagination,
  parseSorting,
  parseSearch,
};