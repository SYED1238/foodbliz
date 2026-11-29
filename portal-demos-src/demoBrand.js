/**
 * Dynamic Restaurant Branding Resolver for Portals Guide Demo.
 * Reads ?brand= & ?city= & ?code= query params (or sessionStorage) so every FoodBliz
 * client account (e.g., "Arabian Mandi") sees its own restaurant identity across
 * Kitchen, Delivery, and Owner portals instead of hardcoded Savera Paradise.
 */

import { DEMO_BASE } from './demoImageResolver.js';

const BRAND_STORAGE_KEY = 'quickbite_demo_brand_ctx_v1';

function buildMonogramLogoSvgDataUri(initials, portal) {
  const palette = portal === 'delivery'
    ? { bg1: '#0F172A', bg2: '#065F46', ring: '#34D399', text: '#ECFDF5', accent: '#6EE7B7' }
    : (portal === 'owner'
      ? { bg1: '#191817', bg2: '#29231E', ring: '#F59E0B', text: '#FAF7F1', accent: '#F3B34F' }
      : { bg1: '#191817', bg2: '#3B1E14', ring: '#EA580C', text: '#FAF7F1', accent: '#FDBA74' });

  const safeInitials = String(initials || 'FB').replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase() || 'FB';
  const badgeIcon = portal === 'delivery' ? '⚡' : (portal === 'owner' ? '★' : '●');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${palette.bg1}"/>
        <stop offset="100%" stop-color="${palette.bg2}"/>
      </linearGradient>
    </defs>
    <circle cx="48" cy="48" r="46" fill="url(#g)" stroke="${palette.ring}" stroke-width="4"/>
    <circle cx="48" cy="48" r="39" fill="none" stroke="${palette.accent}" stroke-opacity="0.28" stroke-width="1.5"/>
    <text x="48" y="57" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="32" font-weight="800" letter-spacing="1" fill="${palette.text}">${safeInitials}</text>
    <text x="48" y="24" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" fill="${palette.accent}">${badgeIcon}</text>
  </svg>`;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function deriveCouponCode(name, codeParam) {
  const cleanFirst = String(name || '')
    .trim()
    .split(/\s+/)[0]
    ?.replace(/[^A-Za-z0-9]/g, '')
    .toUpperCase();
  if (cleanFirst && cleanFirst.length >= 3) {
    return `${cleanFirst.slice(0, 8)}20`;
  }
  const cleanCode = String(codeParam || '').replace(/[^A-Za-z0-9]/g, '').toUpperCase();
  if (cleanCode && cleanCode.length >= 3) {
    return `${cleanCode.slice(0, 6)}20`;
  }
  return 'FOODBLIZ20';
}

function deriveInitials(name) {
  const words = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0] || ''}${words[1][0] || ''}`.toUpperCase();
  }
  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase();
  }
  return 'SP';
}

export function getDemoBrand() {
  let name = 'Savera Paradise';
  let city = 'Ramanagara';
  let code = '';

  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search || '');
    const paramBrand = (params.get('brand') || '').trim();
    const paramCity = (params.get('city') || '').trim();
    const paramCode = (params.get('code') || '').trim();

    if (paramBrand) {
      name = paramBrand;
      city = paramCity || (paramBrand.toLowerCase().includes('savera') ? 'Ramanagara' : '');
      code = paramCode;
      try {
        sessionStorage.setItem(BRAND_STORAGE_KEY, JSON.stringify({ name, city, code }));
      } catch {}
    } else {
      try {
        const storedRaw = sessionStorage.getItem(BRAND_STORAGE_KEY);
        if (storedRaw) {
          const parsed = JSON.parse(storedRaw);
          if (parsed?.name) {
            name = String(parsed.name).trim();
            city = parsed.city ? String(parsed.city).trim() : '';
            code = parsed.code ? String(parsed.code).trim() : '';
          }
        }
      } catch {}
    }
  }

  const isDefaultSavera = /savera\s*paradise/i.test(name);
  const words = name.split(/\s+/).filter(Boolean);
  const firstWord = words[0] || name;
  const restWords = words.slice(1).join(' ');
  const resolvedCity = city || (isDefaultSavera ? 'Ramanagara' : 'City Center');
  const address = isDefaultSavera
    ? 'Railway Station Road, Ramanagara'
    : (city ? `Main Road, ${city}` : `${name} Central Kitchen`);
  const fullAddress = isDefaultSavera
    ? 'Aga complex, Railway Station Road, opp. to UCO BANK, Mandipet, Agrahar, Ramanagara, Karnataka 562159'
    : `${address}`;
  const hub = city ? `${city} Hub` : `${firstWord} Central Hub`;
  const couponCode = isDefaultSavera ? 'SAVERA20' : deriveCouponCode(name, code);
  const initials = deriveInitials(name);
  const fileSlug = name.replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'Restaurant';

  return {
    name,
    firstWord,
    restWords,
    initials,
    city: resolvedCity,
    hasExplicitCity: Boolean(city),
    address,
    fullAddress,
    hub,
    couponCode,
    offerTitle: `Craving ${firstWord}? Get 20% OFF Today!`,
    fileSlug,
    isDefaultSavera,
    getQueryString() {
      if (isDefaultSavera && !code) return '';
      const qp = new URLSearchParams();
      qp.set('brand', name);
      if (city) qp.set('city', city);
      if (code) qp.set('code', code);
      return qp.toString();
    },
    getPortalLogoUrl(portal) {
      if (isDefaultSavera) {
        if (portal === 'delivery') return `${DEMO_BASE}/rider-logo.png`;
        if (portal === 'owner') return `${DEMO_BASE}/owner-logo.png`;
        return `${DEMO_BASE}/admin-logo.png`;
      }
      return buildMonogramLogoSvgDataUri(initials, portal);
    }
  };
}

export function applyBrandToDocument() {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const b = getDemoBrand();
  const path = (window.location.pathname || '').toLowerCase();
  const querySuffix = b.getQueryString() ? `?${b.getQueryString()}` : '';

  if (path.includes('admin')) {
    document.title = `${b.name} Admin Portal — Restaurant Control Hub`;
    const logoImg = document.querySelector('.admin-logo .brand-logo-img');
    if (logoImg) {
      logoImg.setAttribute('src', b.getPortalLogoUrl('admin'));
      logoImg.setAttribute('alt', `${b.name} Kitchen Portal`);
    }
    const adminLogoAnchor = document.querySelector('a.admin-logo');
    if (adminLogoAnchor) {
      adminLogoAnchor.setAttribute('href', `${DEMO_BASE}/admin.html${querySuffix}`);
    }
    const logoTextEl = document.querySelector('.admin-logo .logo-text');
    if (logoTextEl) {
      logoTextEl.textContent = '';
      logoTextEl.appendChild(document.createTextNode(b.firstWord));
      if (b.restWords) {
        const accent = document.createElement('span');
        accent.className = 'logo-text-accent';
        accent.textContent = ` ${b.restWords}`;
        logoTextEl.appendChild(accent);
      }
    }
    const radiusSummary = document.querySelector('#radius-collapsed-summary');
    if (radiusSummary) {
      const strongs = radiusSummary.querySelectorAll('strong');
      if (strongs.length >= 2) {
        strongs[1].textContent = `${b.name} (${b.city})`;
      }
    }
    const inputOfferCode = document.getElementById('input-offer-code');
    if (inputOfferCode && !b.isDefaultSavera && inputOfferCode.value === 'SAVERA20') {
      inputOfferCode.value = b.couponCode;
    }
    const inputOfferTitle = document.getElementById('input-offer-title');
    if (inputOfferTitle && !b.isDefaultSavera && inputOfferTitle.value.includes('Savera Paradise')) {
      inputOfferTitle.value = `Craving ${b.name} Delicious Food? Get Special Discount Today!`;
    }
    const previewOfferTitle = document.getElementById('preview-offer-title');
    if (previewOfferTitle && !b.isDefaultSavera && previewOfferTitle.textContent.includes('Savera')) {
      previewOfferTitle.textContent = b.offerTitle;
    }
    const previewCodeDisp = document.getElementById('preview-badge-code-display');
    if (previewCodeDisp && !b.isDefaultSavera && previewCodeDisp.textContent === 'SAVERA20') {
      previewCodeDisp.textContent = b.couponCode;
    }
  } else if (path.includes('delivery')) {
    document.title = `${b.name} Rider — Delivery Partner App`;
    const logoImg = document.querySelector('.rider-logo .brand-logo-img');
    if (logoImg) {
      logoImg.setAttribute('src', b.getPortalLogoUrl('delivery'));
      logoImg.setAttribute('alt', `${b.name} Rider`);
    }
    const riderLogoAnchor = document.querySelector('a.rider-logo');
    if (riderLogoAnchor) {
      riderLogoAnchor.setAttribute('href', `${DEMO_BASE}/delivery.html${querySuffix}`);
    }
    const riderLogoText = document.querySelector('.rider-logo-text');
    if (riderLogoText) {
      riderLogoText.innerHTML = '';
      const hideMob = document.createElement('span');
      hideMob.className = 'hide-mobile';
      hideMob.textContent = `${b.name} `;
      const showMob = document.createElement('span');
      showMob.className = 'show-mobile';
      showMob.textContent = `${b.firstWord} `;
      const strong = document.createElement('strong');
      strong.textContent = 'Rider';
      riderLogoText.append(hideMob, showMob, strong);
    }
    const dropDesc = document.querySelector('#modal-rider-drop-backdrop .confirm-modal-header p');
    if (dropDesc) {
      dropDesc.textContent = `Unable to reach ${b.name} to pick up bag? Choose a reason to return the order to the available orders pool.`;
    }
    const hubTitle = document.querySelector('.full-profile-hub-box strong');
    if (hubTitle) {
      hubTitle.textContent = `${b.name} Central Hub`;
    }
  } else if (path.includes('owner')) {
    document.title = `${b.name} — Owner Portal | Sales, Cash Drawer & Delivery Settlements`;
    const logoImgs = document.querySelectorAll('.owner-lock-bubble .brand-logo-img, .owner-header-bubble .brand-logo-img');
    logoImgs.forEach(img => {
      img.setAttribute('src', b.getPortalLogoUrl('owner'));
      img.setAttribute('alt', `${b.name} Owner Portal`);
    });
    const lockH2 = document.querySelector('#owner-lock-overlay .lock-brand-badge h2');
    if (lockH2) lockH2.textContent = b.name;
    const ownerTitle = document.querySelector('.owner-header .owner-title');
    if (ownerTitle) ownerTitle.textContent = b.name;
    const footerBrand = document.querySelector('.owner-footer .footer-left span:first-child');
    if (footerBrand) footerBrand.textContent = `👑 ${b.name} — Proprietor & Owner Portal`;
    const kitchenFooterLink = document.querySelector('.owner-footer a[href="/admin.html"], .owner-footer a[href^="/portal-demos/admin.html"]');
    if (kitchenFooterLink) kitchenFooterLink.setAttribute('href', `${DEMO_BASE}/admin.html${querySuffix}`);
    const riderFooterLink = document.querySelector('.owner-footer a[href="/delivery.html"], .owner-footer a[href^="/portal-demos/delivery.html"]');
    if (riderFooterLink) riderFooterLink.setAttribute('href', `${DEMO_BASE}/delivery.html${querySuffix}`);
    const storeFooterLink = document.querySelector('.owner-footer a[href="/"]');
    if (storeFooterLink) storeFooterLink.style.display = 'none';
  }
}
