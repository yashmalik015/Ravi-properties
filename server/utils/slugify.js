export const slugify = (text = '') =>
  String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

export const uniqueSlug = (baseText) => {
  const base = slugify(baseText) || 'property';
  const suffix = Math.random().toString(36).slice(2, 7);
  return `${base}-${suffix}`;
};
