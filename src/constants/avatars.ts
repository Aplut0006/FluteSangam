export const CARTOON_AVATARS = [
  "https://api.dicebear.com/7.x/adventurer/svg?seed=Felix",
  "https://api.dicebear.com/7.x/adventurer/svg?seed=Bella",
  "https://api.dicebear.com/7.x/adventurer/svg?seed=Buddy",
  "https://api.dicebear.com/7.x/adventurer/svg?seed=Milo",
  "https://api.dicebear.com/7.x/adventurer/svg?seed=Oliver",
  "https://api.dicebear.com/7.x/adventurer/svg?seed=Leo",
  "https://api.dicebear.com/7.x/adventurer/svg?seed=Chloe",
  "https://api.dicebear.com/7.x/adventurer/svg?seed=Max",
  "https://api.dicebear.com/7.x/adventurer/svg?seed=Lily",
  "https://api.dicebear.com/7.x/adventurer/svg?seed=Zoe"
];

export const MAX_PHOTO_URL_LENGTH = 500;

export function isDataUrl(url?: string | null): boolean {
  return typeof url === 'string' && url.trim().toLowerCase().startsWith('data:');
}

export function isValidAvatarUrl(url?: string | null): boolean {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > MAX_PHOTO_URL_LENGTH) return false;
  return trimmed.startsWith('https://');
}

export function getDeterministicAvatar(seed?: string | null): string {
  const key = (seed && seed.trim()) || 'flutesangam';
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return CARTOON_AVATARS[hash % CARTOON_AVATARS.length];
}

/**
 * Keeps valid short https:// URLs (such as Google lh3.googleusercontent.com
 * photos and the 10 DiceBear cartoon avatars) and replaces missing or data:
 * base64 URLs with a deterministic avatar from CARTOON_AVATARS.
 */
export function getSafeAvatarUrl(url?: string | null, seed?: string | null): string {
  if (isValidAvatarUrl(url)) {
    return (url as string).trim();
  }
  return getDeterministicAvatar(seed);
}
