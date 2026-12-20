export function paginate(items, page, perPage) {
    const safePerPage = Math.max(1, Math.trunc(perPage));
    const total = items.length;
    if (total === 0) {
        return {
            data: [],
            page: 1,
            pages: 0,
            total: 0,
        };
    }
    const pages = Math.ceil(total / safePerPage);
    const safePage = Math.min(Math.max(1, Math.trunc(page)), pages);
    const start = (safePage - 1) * safePerPage;
    return {
        data: items.slice(start, start + safePerPage),
        page: safePage,
        pages,
        total,
    };
}
//# sourceMappingURL=paginate.js.map