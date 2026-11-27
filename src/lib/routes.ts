export type AppRoute =
  | { kind: 'home' }
  | { kind: 'admin' }
  | { kind: 'course'; slug: string }
  | { kind: 'blog'; id: string };

export function getPortfolioBasePath(): string {
  const base = import.meta.env.BASE_URL || '/';
  return base.endsWith('/') ? base : `${base}/`;
}

export function getAdminPath(): string {
  return `${getPortfolioBasePath()}myadmin`;
}

export function getCoursePath(slug: string): string {
  return `${getPortfolioBasePath()}courses/${encodeURIComponent(slug)}`;
}

export function getBlogDetailPath(blogId: string): string {
  return `${getPortfolioBasePath()}blogs/${encodeURIComponent(blogId)}`;
}

export function resolveCurrentRoute(): AppRoute {
  if (typeof window === 'undefined') return { kind: 'home' };

  const base = getPortfolioBasePath().replace(/\/+$/, '');
  const path = window.location.pathname.replace(/\/+$/, '');
  const relativePath =
    base && path.startsWith(base) ? path.slice(base.length) : path;
  const cleanPath = relativePath.replace(/\/+$/, '');
  const lower = cleanPath.toLowerCase();

  const hash = window.location.hash.replace(/^#/, '').replace(/\/+$/, '');
  const hashLower = hash.toLowerCase();

  if (lower === '/myadmin' || hashLower === '/myadmin' || hashLower === 'myadmin') {
    return { kind: 'admin' };
  }

  if (lower.startsWith('/courses/')) {
    const slug = decodeURIComponent(cleanPath.slice('/courses/'.length));
    if (slug) return { kind: 'course', slug };
  }

  if (hashLower.startsWith('/courses/') || hashLower.startsWith('courses/')) {
    const raw = hash.startsWith('/') ? hash.slice('/courses/'.length) : hash.slice('courses/'.length);
    const slug = decodeURIComponent(raw);
    if (slug) return { kind: 'course', slug };
  }

  if (lower.startsWith('/blogs/')) {
    const id = decodeURIComponent(cleanPath.slice('/blogs/'.length));
    if (id) return { kind: 'blog', id };
  }

  if (hashLower.startsWith('/blogs/') || hashLower.startsWith('blogs/')) {
    const raw = hash.startsWith('/') ? hash.slice('/blogs/'.length) : hash.slice('blogs/'.length);
    const id = decodeURIComponent(raw);
    if (id) return { kind: 'blog', id };
  }

  return { kind: 'home' };
}

export function isAdminRoute(): boolean {
  return resolveCurrentRoute().kind === 'admin';
}
