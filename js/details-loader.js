export const MAX_RELATED_GAMES = 3;
export async function loadDetails(service, id, signal) {
    const [itemResult, reviewsResult] = await Promise.allSettled([
        service.getItem(id, signal),
        service.getReviews(id, signal),
    ]);
    if (itemResult.status === 'rejected') {
        throw itemResult.reason;
    }
    const item = itemResult.value;
    const samePlatforms = await service.getItemsByPlatforms(item.platforms, signal);
    return {
        item,
        reviews: reviewsResult.status === 'fulfilled' ? reviewsResult.value : null,
        related: samePlatforms
            .filter((other) => other.id !== item.id)
            .slice(0, MAX_RELATED_GAMES),
    };
}
//# sourceMappingURL=details-loader.js.map