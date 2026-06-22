export const isSafeNavId = (value: string | null): value is string => {
  return !!value && /^[a-z0-9_]+$/i.test(value);
};

export const updateUrlHash = (wsId: string, pageId: string) => {
  if (!isSafeNavId(wsId) || !isSafeNavId(pageId)) return;
  window.location.hash = `workspace=${encodeURIComponent(wsId)}&page=${encodeURIComponent(pageId)}`;
};
