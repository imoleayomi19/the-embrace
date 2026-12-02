let pendingBlogScrollPosition: number | null = null;

export function saveBlogScrollPosition(scrollPosition: number) {
  pendingBlogScrollPosition = scrollPosition;
}

export function hasPendingBlogScrollPosition() {
  return pendingBlogScrollPosition !== null;
}

export function consumePendingBlogScrollPosition() {
  const scrollPosition = pendingBlogScrollPosition;
  pendingBlogScrollPosition = null;
  return scrollPosition;
}
