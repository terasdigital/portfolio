export function getHttpUrl(value: string | null | undefined) {
  const input = value?.trim();
  if (!input || !/^https?:\/\//i.test(input)) return null;

  try {
    return new URL(input).href;
  } catch {
    return null;
  }
}

export function getImageUrl(value: string | null | undefined) {
  const input = value?.trim();
  return input && /^\/(?![\/\\])/.test(input) ? input : getHttpUrl(input);
}
