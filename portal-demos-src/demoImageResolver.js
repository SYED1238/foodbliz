/**
 * Resolves Savera Paradise R2 image keys (/api/r2-image?key=...) and root-relative
 * public paths (/images/..., /avatars/..., /*.png) to bundled local assets
 * served cleanly under /portal-demos/ (with zero external R2 credentials needed).
 */

export const DEMO_BASE = '/portal-demos';

export const DEMO_RIDER_AVATAR_MAP = {
  'profile/female/3D_Female_Avatar_Icon_with_Headphones___Minimalist_Round_Profile_Picture-removebg-preview.png': `${DEMO_BASE}/avatars/rider-1.svg?avatar=female_headphones`,
  'profile/female/3D_Female_Avatar_Icon_with_Blonde_Hair___Minimalist_Round_Profile_Picture-removebg-preview.png': `${DEMO_BASE}/avatars/rider-2.svg?avatar=female_blonde`,
  'profile/female/3D_Female_Avatar_Icon_with_Hat___Minimalist_Round_Profile_Picture-removebg-preview.png': `${DEMO_BASE}/avatars/rider-3.svg?avatar=female_hat`,
  'profile/female/3D_Female_Avatar_Icon_with_Curly_Puff_Hair_and_Glasses___Minimalist_Round_Profile_Picture-removebg-preview.png': `${DEMO_BASE}/avatars/rider-4.svg?avatar=female_curly`,
  'profile/male/3D_Male_Avatar_Icon_with_Headphones___Minimalist_Round_Profile_Picture-removebg-preview.png': `${DEMO_BASE}/avatars/rider-5.svg?avatar=male_headphones`,
  'profile/male/3D_Male_Avatar_Icon_with_Black_Cap___Minimalist_Round_Profile_Picture-removebg-preview.png': `${DEMO_BASE}/avatars/rider-1.svg?avatar=male_cap`,
  'profile/male/3D_Cowboy_Male_Avatar_Icon___Minimalist_Round_Profile_Picture-removebg-preview.png': `${DEMO_BASE}/avatars/rider-2.svg?avatar=male_cowboy`,
  'profile/male/3D_Male_Avatar_Icon_with_Orange_Hair___Minimalist_Round_Profile_Picture-removebg-preview.png': `${DEMO_BASE}/avatars/rider-3.svg?avatar=male_orange`
};

const BIRYANI_PLATES = [
  `${DEMO_BASE}/chicken-biryani-plate.png`,
  `${DEMO_BASE}/biryani-plate-1.png`,
  `${DEMO_BASE}/biryani-plate-2.png`,
  `${DEMO_BASE}/biryani-plate-3.png`,
  `${DEMO_BASE}/images/intro/plate-biryani.webp`
];

function hashString(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = ((h << 5) - h + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

export function resolveR2KeyToLocalAsset(rawKey, hint = '') {
  const key = String(rawKey || '').replace(/^\/+/, '').trim();
  const combined = `${key} ${hint}`.toLowerCase();

  if (DEMO_RIDER_AVATAR_MAP[key]) {
    return DEMO_RIDER_AVATAR_MAP[key];
  }
  if (key.startsWith('profile/')) {
    const idx = (hashString(key) % 5) + 1;
    return `${DEMO_BASE}/avatars/rider-${idx}.svg?avatar=${encodeURIComponent(key.slice(-18))}`;
  }

  if (key.startsWith('categories/')) {
    if (combined.includes('biryani') || combined.includes('bm077')) return `${DEMO_BASE}/chicken-biryani-plate.png`;
    if (combined.includes('bbq') || combined.includes('tandoori')) return `${DEMO_BASE}/images/intro/plate-bbq.webp`;
    if (combined.includes('seafood')) return `${DEMO_BASE}/images/intro/plate-seafood.webp`;
    if (combined.includes('chinese')) return `${DEMO_BASE}/images/crispy-chicken.jpg`;
    if (combined.includes('kebab') || combined.includes('kabab')) return `${DEMO_BASE}/images/intro/plate-kebab.webp`;
    if (combined.includes('chicken_curry') || combined.includes('gravy')) return '/images/why-black-plate.jpg';
    if (combined.includes('bread') || combined.includes('roti')) return '/images/hero-spread.jpg';
    if (combined.includes('shawarma')) return `${DEMO_BASE}/biryani-plate-2.png`;
    if (combined.includes('paneer') || combined.includes('dal') || combined.includes('veg')) return '/images/bento-customer-bowls.jpg';
    return `${DEMO_BASE}/biryani-plate-1.png`;
  }

  if (combined.includes('mutton')) return `${DEMO_BASE}/mutton-biryani-plate.png`;
  if (combined.includes('biryani') || combined.includes('10001689') || combined.includes('rice')) {
    return BIRYANI_PLATES[hashString(key || combined) % BIRYANI_PLATES.length];
  }
  if (combined.includes('tandoori') || combined.includes('alfam') || combined.includes('gril') || combined.includes('bbq') || combined.includes('teetar')) {
    return `${DEMO_BASE}/images/intro/plate-bbq.webp`;
  }
  if (combined.includes('prawn') || combined.includes('fish') || combined.includes('apolo') || combined.includes('seafood')) {
    return `${DEMO_BASE}/images/intro/plate-seafood.webp`;
  }
  if (combined.includes('kabab') || combined.includes('kebab') || combined.includes('tikka')) {
    return `${DEMO_BASE}/images/intro/plate-kebab.webp`;
  }
  if (
    combined.includes('crispy') ||
    combined.includes('manchurian') ||
    combined.includes('chilli') ||
    combined.includes('65') ||
    combined.includes('lollipop') ||
    combined.includes('pepper') ||
    combined.includes('peeper') ||
    combined.includes('shezwan') ||
    combined.includes('lemon') ||
    combined.includes('555') ||
    combined.includes('noorie')
  ) {
    return `${DEMO_BASE}/images/crispy-chicken.jpg`;
  }
  if (combined.includes('curry') || combined.includes('masala') || combined.includes('kadai') || combined.includes('gravy')) {
    return '/images/why-black-plate.jpg';
  }
  if (combined.includes('naan') || combined.includes('roti') || combined.includes('parota') || combined.includes('kulcha')) {
    return '/images/hero-spread.jpg';
  }
  if (combined.includes('paneer') || combined.includes('soup') || combined.includes('dal') || combined.includes('veg')) {
    return '/images/bento-customer-bowls.jpg';
  }
  return `${DEMO_BASE}/images/crispy-chicken.jpg`;
}

export function resolveDemoAssetUrl(rawUrl, fallbackHint = '') {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('data:') || trimmed.startsWith('blob:')) return trimmed;
  if (trimmed.startsWith(DEMO_BASE)) return trimmed;

  if (trimmed.startsWith('/api/r2-image')) {
    try {
      const idx = trimmed.indexOf('key=');
      const rawKey = idx >= 0 ? decodeURIComponent(trimmed.slice(idx + 4).split('&')[0]) : '';
      return resolveR2KeyToLocalAsset(rawKey, fallbackHint);
    } catch {
      return `${DEMO_BASE}/images/crispy-chicken.jpg`;
    }
  }

  if (
    trimmed.startsWith('dishes/') ||
    trimmed.startsWith('categories/') ||
    trimmed.startsWith('profile/')
  ) {
    return resolveR2KeyToLocalAsset(trimmed, fallbackHint);
  }

  if (
    trimmed.startsWith('/avatars/') ||
    trimmed.startsWith('/audio/') ||
    trimmed === '/images/crispy-chicken.jpg' ||
    trimmed.startsWith('/images/intro/') ||
    trimmed === '/admin-logo.png' ||
    trimmed === '/owner-logo.png' ||
    trimmed === '/rider-logo.png' ||
    trimmed === '/savera-logo.png' ||
    trimmed.startsWith('/biryani-plate-') ||
    trimmed === '/chicken-biryani-plate.png' ||
    trimmed === '/mutton-biryani-plate.png'
  ) {
    return `${DEMO_BASE}${trimmed}`;
  }

  return trimmed;
}
