/**
 * Interactive Demo Sandbox Shim for Savera Paradise Portals Guide.
 * - Seeds realistic Kitchen, Delivery & Owner demo state into localStorage on first visit.
 * - Intercepts /api/* and /version.json calls so portals run 100% locally & safely.
 * - Keeps all 3 embedded portals synchronized across tabs/iframes via BroadcastChannel.
 */

import { resolveDemoAssetUrl, DEMO_BASE } from './demoImageResolver.js';
import { getDemoBrand, applyBrandToDocument } from './demoBrand.js';

const DEMO_SEED_FLAG = 'quickbite_demo_seeded_v2';
const DEMO_BRAND_SIG_KEY = 'quickbite_demo_active_brand_sig_v1';
const ORDERS_KEY = 'quickbite_orders';
const RIDERS_KEY = 'quickbite_riders';
const SETTINGS_KEY = 'quickbite_settings';
const CATEGORIES_KEY = 'quickbite_categories';
const DISHES_KEY = 'quickbite_dishes';
const CAT_IMAGES_KEY = 'quickbite_category_images';
const UPLOADED_IMAGES_KEY = 'quickbite_uploaded_images';

function toBase64Url(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  bytes.forEach(b => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

export function createDemoSignedToken(role, riderPin = null) {
  const payload = {
    role,
    ...(riderPin ? { pin: String(riderPin) } : {}),
    exp: Date.now() + 24 * 60 * 60 * 1000,
    demo: true
  };
  return `${toBase64Url(JSON.stringify(payload))}.demo_sig_${role}`;
}

function getDemoRiders() {
  const isoNow = new Date().toISOString();
  const earlier = new Date(Date.now() - 45 * 60 * 1000).toISOString();
  return [
    {
      id: 'rider-2233',
      pin: '2233',
      name: 'Zaid Khan',
      phone: '+91 98451 22334',
      vehicle: '🏍️ Honda Activa 6G',
      avatar: '🏍️',
      avatarImg: `${DEMO_BASE}/avatars/rider-2.svg?avatar=male_cowboy`,
      status: 'online',
      maxActiveOrders: 2,
      earnings: 640,
      trips: 5,
      upiVpa: 'zaidkhan.delivery@okaxis',
      cashSettledAt: null,
      cashHandoverStatus: 'pending_owner_approval',
      cashHandoverAmount: 1300,
      cashHandoverRequestedAt: earlier
    },
    {
      id: 'rider-4422',
      pin: '4422',
      name: 'Tanveer Ahmed',
      phone: '+91 97777 66666',
      vehicle: '🏍️ Bajaj Pulsar 150',
      avatar: '🏍️',
      avatarImg: `${DEMO_BASE}/avatars/rider-1.svg?avatar=male_cap`,
      status: 'online',
      maxActiveOrders: 2,
      earnings: 520,
      trips: 4,
      upiVpa: 'tanveer4422@ybl',
      cashSettledAt: null
    },
    {
      id: 'rider-4455',
      pin: '4455',
      name: 'Salman Ahmed',
      phone: '+91 96666 55555',
      vehicle: '🛵 TVS Jupiter',
      avatar: '🛵',
      avatarImg: `${DEMO_BASE}/avatars/rider-5.svg?avatar=male_headphones`,
      status: 'offline',
      maxActiveOrders: 1,
      earnings: 290,
      trips: 2,
      upiVpa: 'salman4455@paytm',
      cashSettledAt: isoNow
    },
    {
      id: 'rider-8811',
      pin: '8811',
      name: 'Arif Khan',
      phone: '+91 95555 44444',
      vehicle: '⚡ Ather 450X EV',
      avatar: '⚡',
      avatarImg: `${DEMO_BASE}/avatars/rider-3.svg?avatar=male_orange`,
      status: 'online',
      maxActiveOrders: 1,
      earnings: 380,
      trips: 3,
      upiVpa: 'arif8811@okicici'
    }
  ];
}

function getDemoOrders() {
  const brand = getDemoBrand();
  const cityLabel = brand.city;
  const brandFirst = brand.firstWord;
  const now = Date.now();
  const minAgo = (m) => new Date(now - m * 60 * 1000).toISOString();
  const dayAgoHours = (d, h = 2) => {
    const dt = new Date(now);
    dt.setDate(dt.getDate() - d);
    dt.setHours(14 + h, 20, 0, 0);
    return dt.toISOString();
  };

  const orders = [
    {
      id: '#QB-1089',
      pickupCode: '1089',
      customerName: 'Ayaan Mirza',
      customerPhone: '+91 98450 31122',
      phone: '9845031122',
      address: 'Opp. Shanthi Theatre, BM Road, Ramanagara',
      deliveryAddress: 'Opp. Shanthi Theatre, BM Road, Ramanagara',
      addressDetails: {
        street: 'BM Road, Opp. Shanthi Theatre',
        landmark: 'Near Bus Stand',
        lat: 12.7248,
        lng: 77.2836,
        distanceKm: 1.6
      },
      items: [
        { name: 'Chicken Dum Biryani (Full)', quantity: 2, qty: 2, price: 220 },
        { name: 'Crispy Chicken Lollipop (6 Pcs)', quantity: 1, qty: 1, price: 210 }
      ],
      itemsSummary: '2x Chicken Dum Biryani (Full), 1x Crispy Chicken Lollipop',
      totalAmount: 650,
      total: '₹650',
      subtotal: 650,
      deliveryFee: 0,
      paymentMethod: 'COD (Cash on Delivery)',
      paymentMode: 'cod',
      isPaidOnline: false,
      status: 'accepted',
      statusLabel: 'Accepted',
      stepIndex: 0,
      alarmAcknowledged: true,
      createdAt: minAgo(3)
    },
    {
      id: '#QB-1088',
      pickupCode: '1088',
      customerName: 'Farhan Siddiqui',
      customerPhone: '+91 99001 44219',
      phone: '9900144219',
      address: 'Ijoor Layout, 2nd Cross, Ramanagara',
      deliveryAddress: 'Ijoor Layout, 2nd Cross, Ramanagara',
      addressDetails: {
        street: '2nd Cross, Ijoor Layout',
        landmark: 'Near Mosque',
        lat: 12.7192,
        lng: 77.2791,
        distanceKm: 2.2
      },
      items: [
        {
          name: 'Savera Family Biryani Combo',
          quantity: 1,
          qty: 1,
          price: 540,
          isCombo: true,
          comboItems: ['2x Chicken Dum Biryani', 'Half Al-Faham', '4x Butter Naan', '2x Campa Cola']
        }
      ],
      itemsSummary: '1x Savera Family Biryani Combo',
      totalAmount: 540,
      total: '₹540',
      subtotal: 540,
      deliveryFee: 0,
      paymentMethod: 'Paid Online (Cashfree)',
      paymentMode: 'online',
      isPaidOnline: true,
      paymentStatus: 'paid',
      status: 'cooking',
      statusLabel: 'Preparing',
      stepIndex: 1,
      alarmAcknowledged: true,
      createdAt: minAgo(11)
    },
    {
      id: '#QB-1087',
      pickupCode: '1087',
      customerName: 'Neha Gowda',
      customerPhone: '+91 97312 88540',
      phone: '9731288540',
      address: 'Kengal Hanumanthaiah Road, Ward 9, Ramanagara',
      deliveryAddress: 'Kengal Hanumanthaiah Road, Ward 9, Ramanagara',
      addressDetails: {
        street: 'KH Road, Ward 9',
        landmark: 'Opposite Water Tank',
        lat: 12.7289,
        lng: 77.2879,
        distanceKm: 2.8
      },
      items: [
        { name: 'Tandoori Chicken (Full)', quantity: 1, qty: 1, price: 420 },
        { name: 'Garlic Naan', quantity: 3, qty: 3, price: 50 }
      ],
      itemsSummary: '1x Tandoori Chicken (Full), 3x Garlic Naan',
      totalAmount: 570,
      total: '₹570',
      subtotal: 570,
      deliveryFee: 0,
      paymentMethod: 'COD (Cash on Delivery)',
      paymentMode: 'cod',
      isPaidOnline: false,
      status: 'ready_for_pickup',
      statusLabel: 'Ready to Dispatch',
      stepIndex: 2,
      alarmAcknowledged: true,
      createdAt: minAgo(18)
    },
    {
      id: '#QB-1086',
      pickupCode: '1086',
      customerName: 'Imran Pasha',
      customerPhone: '+91 96114 77880',
      phone: '9611477880',
      address: 'Tippu Nagar Main Road, Ramanagara',
      deliveryAddress: 'Tippu Nagar Main Road, Ramanagara',
      addressDetails: {
        street: 'Tippu Nagar Main Road',
        landmark: 'Near UCO Bank ATM',
        lat: 12.7165,
        lng: 77.2895,
        distanceKm: 1.9
      },
      items: [
        { name: 'Prawns Pepper Dry', quantity: 1, qty: 1, price: 310 },
        { name: 'Mutton Dum Biryani (Full)', quantity: 1, qty: 1, price: 340 }
      ],
      itemsSummary: '1x Prawns Pepper Dry, 1x Mutton Dum Biryani (Full)',
      totalAmount: 650,
      total: '₹650',
      subtotal: 650,
      deliveryFee: 0,
      paymentMethod: 'COD (Cash on Delivery)',
      paymentMode: 'cod',
      isPaidOnline: false,
      status: 'ready_for_pickup',
      statusLabel: 'Ready to Dispatch',
      stepIndex: 2,
      alarmAcknowledged: true,
      assignedRiderPin: '2233',
      assigned_rider_pin: '2233',
      assignedRiderName: 'Zaid Khan',
      assigned_rider_name: 'Zaid Khan',
      createdAt: minAgo(22)
    },
    {
      id: '#QB-1085',
      pickupCode: '1085',
      customerName: 'Kavya Nair',
      customerPhone: '+91 98807 65120',
      phone: '9880765120',
      address: 'Channapatna Bypass Junction, Ramanagara',
      deliveryAddress: 'Channapatna Bypass Junction, Ramanagara',
      addressDetails: {
        street: 'Bypass Service Road',
        landmark: 'Near Shell Petrol Bunk',
        lat: 12.7131,
        lng: 77.2745,
        distanceKm: 3.1
      },
      items: [
        { name: 'Al-Faham Charcoal Chicken (Half)', quantity: 2, qty: 2, price: 230 },
        { name: 'Butter Roti', quantity: 4, qty: 4, price: 35 }
      ],
      itemsSummary: '2x Al-Faham Charcoal Chicken (Half), 4x Butter Roti',
      totalAmount: 600,
      total: '₹600',
      subtotal: 600,
      deliveryFee: 0,
      paymentMethod: 'COD (Cash on Delivery)',
      paymentMode: 'cod',
      isPaidOnline: false,
      status: 'on_the_way',
      statusLabel: 'Dispatched',
      stepIndex: 3,
      alarmAcknowledged: true,
      assignedRiderPin: '2233',
      assigned_rider_pin: '2233',
      assignedRiderName: 'Zaid Khan',
      assigned_rider_name: 'Zaid Khan',
      assignedAt: minAgo(14),
      createdAt: minAgo(32)
    },
    {
      id: '#QB-1084',
      pickupCode: '1084',
      customerName: 'Rahul Sharma',
      customerPhone: '+91 98765 43210',
      phone: '9876543210',
      address: 'MG Road, Near Old Bus Stand, Ramanagara',
      deliveryAddress: 'MG Road, Near Old Bus Stand, Ramanagara',
      addressDetails: { distanceKm: 2.1, lat: 12.721, lng: 77.284 },
      items: [
        { name: 'Chicken Dum Biryani (Full)', quantity: 2, qty: 2, price: 220 },
        { name: 'Guntur Chicken Dry', quantity: 1, qty: 1, price: 260 }
      ],
      itemsSummary: '2x Chicken Dum Biryani (Full), 1x Guntur Chicken Dry',
      totalAmount: 700,
      total: '₹700',
      paymentMethod: 'COD (Cash on Delivery)',
      paymentMode: 'cod',
      isPaidOnline: false,
      status: 'delivered',
      statusLabel: 'Delivered',
      stepIndex: 4,
      alarmAcknowledged: true,
      assignedRiderPin: '2233',
      assigned_rider_pin: '2233',
      assignedRiderName: 'Zaid Khan',
      assigned_rider_name: 'Zaid Khan',
      cashCollected: 700,
      cash_collected: 700,
      createdAt: minAgo(95),
      deliveredAt: minAgo(62)
    },
    {
      id: '#QB-1083',
      pickupCode: '1083',
      customerName: 'Priya Reddy',
      customerPhone: '+91 98765 43212',
      phone: '9876543212',
      address: 'Railway Colony, Near UCO Bank, Ramanagara',
      deliveryAddress: 'Railway Colony, Near UCO Bank, Ramanagara',
      addressDetails: { distanceKm: 1.5, lat: 12.725, lng: 77.281 },
      items: [
        { name: 'Paneer Butter Masala', quantity: 1, qty: 1, price: 240 },
        { name: 'Butter Naan', quantity: 4, qty: 4, price: 45 }
      ],
      itemsSummary: '1x Paneer Butter Masala, 4x Butter Naan',
      totalAmount: 420,
      total: '₹420',
      paymentMethod: 'Paid Online (Cashfree)',
      paymentMode: 'online',
      isPaidOnline: true,
      paymentStatus: 'paid',
      status: 'delivered',
      statusLabel: 'Delivered',
      stepIndex: 4,
      alarmAcknowledged: true,
      assignedRiderPin: '2233',
      assigned_rider_pin: '2233',
      assignedRiderName: 'Zaid Khan',
      assigned_rider_name: 'Zaid Khan',
      createdAt: minAgo(135),
      deliveredAt: minAgo(105)
    },
    {
      id: '#QB-1082',
      pickupCode: '1082',
      customerName: 'Mohammed Zeeshan',
      customerPhone: '+91 98765 43213',
      phone: '9876543213',
      address: 'Tippu Circle, 4th Main, Ramanagara',
      deliveryAddress: 'Tippu Circle, 4th Main, Ramanagara',
      addressDetails: { distanceKm: 2.9, lat: 12.718, lng: 77.291 },
      items: [
        { name: 'Chicken Tikka Kabab (Half)', quantity: 2, qty: 2, price: 210 },
        { name: 'Jeera Rice', quantity: 1, qty: 1, price: 180 }
      ],
      itemsSummary: '2x Chicken Tikka Kabab (Half), 1x Jeera Rice',
      totalAmount: 600,
      total: '₹600',
      paymentMethod: 'COD (Cash on Delivery)',
      paymentMode: 'cod',
      isPaidOnline: false,
      status: 'delivered',
      statusLabel: 'Delivered',
      stepIndex: 4,
      alarmAcknowledged: true,
      assignedRiderPin: '2233',
      assigned_rider_pin: '2233',
      assignedRiderName: 'Zaid Khan',
      assigned_rider_name: 'Zaid Khan',
      cashCollected: 600,
      cash_collected: 600,
      createdAt: minAgo(190),
      deliveredAt: minAgo(155)
    },
    {
      id: '#QB-1081',
      pickupCode: '1081',
      customerName: 'Sneha Kulkarni',
      customerPhone: '+91 99802 11904',
      phone: '9980211904',
      address: 'Janapada Loka Road, Ramanagara',
      deliveryAddress: 'Janapada Loka Road, Ramanagara',
      addressDetails: { distanceKm: 3.6, lat: 12.708, lng: 77.271 },
      items: [
        { name: 'Savera Special Chicken Biryani', quantity: 2, qty: 2, price: 270 },
        { name: 'Chicken 65 Dry', quantity: 1, qty: 1, price: 240 }
      ],
      itemsSummary: '2x Savera Special Chicken Biryani, 1x Chicken 65 Dry',
      totalAmount: 780,
      total: '₹780',
      paymentMethod: 'Paid Online (Cashfree)',
      paymentMode: 'online',
      isPaidOnline: true,
      paymentStatus: 'paid',
      status: 'delivered',
      statusLabel: 'Delivered',
      stepIndex: 4,
      alarmAcknowledged: true,
      assignedRiderPin: '4422',
      assigned_rider_pin: '4422',
      assignedRiderName: 'Tanveer Ahmed',
      assigned_rider_name: 'Tanveer Ahmed',
      createdAt: minAgo(230),
      deliveredAt: minAgo(195)
    },
    {
      id: '#QB-1080',
      pickupCode: '1080',
      customerName: 'Vikram Rao',
      customerPhone: '+91 94481 55201',
      phone: '9448155201',
      address: 'Agrahar Main Road, Near Temple, Ramanagara',
      deliveryAddress: 'Agrahar Main Road, Near Temple, Ramanagara',
      addressDetails: { distanceKm: 1.4, lat: 12.723, lng: 77.286 },
      items: [
        { name: 'Chilli Chicken Dry', quantity: 1, qty: 1, price: 220 }
      ],
      itemsSummary: '1x Chilli Chicken Dry',
      totalAmount: 220,
      total: '₹220',
      paymentMethod: 'Paid Online (Cashfree)',
      paymentMode: 'online',
      isPaidOnline: true,
      status: 'cancelled',
      statusLabel: 'Cancelled',
      cancellationReason: 'Customer Requested Cancellation',
      stepIndex: -1,
      alarmAcknowledged: true,
      createdAt: minAgo(160)
    },
    {
      id: '#QB-1064',
      pickupCode: '1064',
      customerName: 'Sameer Desai',
      customerPhone: '+91 98455 77112',
      phone: '9845577112',
      address: 'BM Road, Near Clock Tower, Ramanagara',
      deliveryAddress: 'BM Road, Near Clock Tower, Ramanagara',
      addressDetails: { distanceKm: 2.3 },
      items: [
        { name: 'Mutton Dum Biryani (Full)', quantity: 2, qty: 2, price: 340 },
        { name: 'Hariyali Kabab', quantity: 1, qty: 1, price: 240 }
      ],
      itemsSummary: '2x Mutton Dum Biryani (Full), 1x Hariyali Kabab',
      totalAmount: 920,
      total: '₹920',
      paymentMethod: 'Paid Online (Cashfree)',
      paymentMode: 'online',
      isPaidOnline: true,
      status: 'delivered',
      statusLabel: 'Delivered',
      stepIndex: 4,
      alarmAcknowledged: true,
      assignedRiderPin: '2233',
      assigned_rider_pin: '2233',
      assignedRiderName: 'Zaid Khan',
      assigned_rider_name: 'Zaid Khan',
      createdAt: dayAgoHours(1, 0),
      deliveredAt: dayAgoHours(1, 1)
    },
    {
      id: '#QB-1052',
      pickupCode: '1052',
      customerName: 'Ananya Verma',
      customerPhone: '+91 99018 33490',
      phone: '9901833490',
      address: 'Kethohalli Cross, Ramanagara',
      deliveryAddress: 'Kethohalli Cross, Ramanagara',
      addressDetails: { distanceKm: 3.4 },
      items: [
        { name: 'Chicken Dum Biryani (Full)', quantity: 3, qty: 3, price: 220 }
      ],
      itemsSummary: '3x Chicken Dum Biryani (Full)',
      totalAmount: 660,
      total: '₹660',
      paymentMethod: 'COD (Cash on Delivery)',
      paymentMode: 'cod',
      isPaidOnline: false,
      status: 'delivered',
      statusLabel: 'Delivered',
      stepIndex: 4,
      alarmAcknowledged: true,
      assignedRiderPin: '4422',
      assigned_rider_pin: '4422',
      assignedRiderName: 'Tanveer Ahmed',
      assigned_rider_name: 'Tanveer Ahmed',
      createdAt: dayAgoHours(2, 2),
      deliveredAt: dayAgoHours(2, 3)
    }
  ];

  return orders.map(o => ({
    ...o,
    address: o.address ? o.address.replace(/Ramanagara/g, cityLabel) : o.address,
    deliveryAddress: o.deliveryAddress ? o.deliveryAddress.replace(/Ramanagara/g, cityLabel) : o.deliveryAddress,
    itemsSummary: o.itemsSummary ? o.itemsSummary.replace(/\bSavera\b/g, brandFirst) : o.itemsSummary,
    items: Array.isArray(o.items)
      ? o.items.map(it => ({
          ...it,
          name: it.name ? it.name.replace(/\bSavera\b/g, brandFirst) : it.name
        }))
      : o.items
  }));
}

function broadcastSync(type, extra = {}) {
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel('quickbite_sync_channel');
      ch.postMessage({ type, nonce: `demo_${Date.now()}_${Math.random()}`, ...extra });
      ch.close();
    }
  } catch {}
  try {
    window.dispatchEvent(new CustomEvent('quickbite_data_changed', { detail: { type, ...extra } }));
  } catch {}
}

function readJsonArray(key, fallback = []) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function readJsonObj(key, fallback = {}) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function ensureDemoSeedAndSession() {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;

  const params = new URLSearchParams(window.location.search || '');
  const forceReset = params.get('reset_demo') === '1';
  const brand = getDemoBrand();
  const brandSig = `${brand.name}|${brand.city}`;
  const prevBrandSig = localStorage.getItem(DEMO_BRAND_SIG_KEY);

  if (forceReset || localStorage.getItem(DEMO_SEED_FLAG) !== '1' || prevBrandSig !== brandSig) {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(getDemoOrders()));
    localStorage.setItem(RIDERS_KEY, JSON.stringify(getDemoRiders()));
    localStorage.removeItem(UPLOADED_IMAGES_KEY);
    localStorage.removeItem(SETTINGS_KEY);
    localStorage.setItem(DEMO_SEED_FLAG, '1');
    localStorage.setItem(DEMO_BRAND_SIG_KEY, brandSig);
  }

  // Upgrade any stale /api/r2-image URLs cached in localStorage to local /portal-demos assets
  try {
    const cachedRiders = readJsonArray(RIDERS_KEY, []);
    if (cachedRiders.length > 0) {
      let changed = false;
      const fixed = cachedRiders.map(r => {
        if (!r) return r;
        const nextImg = resolveDemoAssetUrl(r.avatarImg || '');
        if (nextImg && nextImg !== r.avatarImg) {
          changed = true;
          return { ...r, avatarImg: nextImg };
        }
        return r;
      });
      if (changed) localStorage.setItem(RIDERS_KEY, JSON.stringify(fixed));
    }
  } catch {}

  try {
    const path = (window.location.pathname || '').toLowerCase();
    const role = path.includes('delivery') ? 'rider' : (path.includes('owner') ? 'owner' : 'admin');
    const lockFlagKey = `quickbite_demo_locked_${role}`;
    const shouldAutoUnlock = params.get('locked') !== '1' && sessionStorage.getItem(lockFlagKey) !== '1';

    if (shouldAutoUnlock) {
      if (role === 'admin' && !sessionStorage.getItem('quickbite_admin_token')) {
        const tok = createDemoSignedToken('admin');
        sessionStorage.setItem('quickbite_admin_token', tok);
        sessionStorage.setItem('quickbite_admin_session_auth', `qb_sess_${tok.slice(0, 32)}`);
      }
      if (role === 'owner' && !sessionStorage.getItem('quickbite_owner_token')) {
        const tok = createDemoSignedToken('owner');
        sessionStorage.setItem('quickbite_owner_token', tok);
        sessionStorage.setItem('quickbite_admin_token', tok);
        sessionStorage.setItem('quickbite_owner_session_auth', `qb_sess_${tok.slice(0, 32)}`);
      }
      if (role === 'rider' && !sessionStorage.getItem('quickbite_rider_token')) {
        const tok = createDemoSignedToken('rider', '2233');
        sessionStorage.setItem('quickbite_rider_token', tok);
        localStorage.setItem('quickbite_rider_token', tok);
        sessionStorage.setItem('quickbite_rider_session_auth', `qb_sess_${tok.slice(0, 32)}`);
        localStorage.setItem('quickbite_rider_session_auth', `qb_sess_${tok.slice(0, 32)}`);
        if (!localStorage.getItem('quickbite_active_rider_pin')) {
          localStorage.setItem('quickbite_active_rider_pin', '2233');
        }
      }
    }
  } catch {}
}

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}

async function handleApiRequest(urlStr, init = {}) {
  const url = new URL(urlStr, window.location.origin);
  const path = url.pathname;
  let body = {};
  if (init.body && typeof init.body === 'string') {
    try { body = JSON.parse(init.body); } catch {}
  }

  // 1. Version endpoint
  if (path === '/version.json') {
    return jsonResponse({ buildId: 'demo', builtAt: new Date().toISOString() });
  }

  // 2. Staff / Admin / Owner / Rider Authentication
  if (path === '/api/admin-auth') {
    if (body.action === 'refresh' && body.token) {
      const currentPath = (window.location.pathname || '').toLowerCase();
      const role = currentPath.includes('owner') ? 'owner' : (currentPath.includes('delivery') ? 'rider' : 'admin');
      return jsonResponse({ success: true, role, token: createDemoSignedToken(role, '2233') });
    }
    const cleanPin = String(body.pin || '').trim();
    const riders = readJsonArray(RIDERS_KEY, getDemoRiders());
    const matchedRider = riders.find(r => r && String(r.pin || '').trim() === cleanPin);

    const currentPath = (window.location.pathname || '').toLowerCase();
    if (cleanPin === '8899' || (cleanPin === '0000' && currentPath.includes('admin'))) {
      return jsonResponse({ success: true, role: 'admin', token: createDemoSignedToken('admin') });
    }
    if (cleanPin === '9900' || (cleanPin === '0000' && currentPath.includes('owner'))) {
      return jsonResponse({ success: true, role: 'owner', token: createDemoSignedToken('owner') });
    }
    if (matchedRider || (cleanPin === '0000' && currentPath.includes('delivery'))) {
      const rider = matchedRider || riders[0];
      return jsonResponse({ success: true, role: 'rider', rider, token: createDemoSignedToken('rider', rider?.pin || cleanPin) });
    }
    return jsonResponse({ success: false, error: 'Invalid Passcode (Demo PINs: Kitchen 8899, Rider 2233, Owner 9900)' }, 401);
  }

  // 3. Admin Store / Settings / Riders / Menu actions
  if (path === '/api/admin-store') {
    const queryAction = url.searchParams.get('action') || body.action || '';
    if (queryAction === 'get_settings') {
      const settings = readJsonObj(SETTINGS_KEY, {});
      return jsonResponse({ success: true, settings });
    }
    if (queryAction === 'list_riders') {
      const riders = readJsonArray(RIDERS_KEY, getDemoRiders());
      return jsonResponse({ success: true, riders });
    }
    if (queryAction === 'save_settings' && body.settings) {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(body.settings));
      broadcastSync('settings', { settings: body.settings });
      return jsonResponse({ success: true, settings: body.settings });
    }
    if (queryAction === 'save_rider' && body.rider) {
      const riders = readJsonArray(RIDERS_KEY, getDemoRiders());
      const incoming = body.rider;
      const idx = riders.findIndex(r => r && (String(r.pin) === String(incoming.pin) || (incoming.id && String(r.id) === String(incoming.id))));
      const normalized = {
        ...incoming,
        id: incoming.id || `rider-${incoming.pin}`,
        avatarImg: resolveDemoAssetUrl(incoming.avatarImg || `${DEMO_BASE}/avatars/rider-2.svg`)
      };
      if (idx >= 0) riders[idx] = { ...riders[idx], ...normalized };
      else riders.push(normalized);
      localStorage.setItem(RIDERS_KEY, JSON.stringify(riders));
      broadcastSync('riders');
      return jsonResponse({ success: true, rider: normalized, riders });
    }
    if (queryAction === 'delete_rider') {
      const pin = String(body.pin || body.riderPin || '').trim();
      const riders = readJsonArray(RIDERS_KEY, getDemoRiders()).filter(r => String(r.pin) !== pin);
      localStorage.setItem(RIDERS_KEY, JSON.stringify(riders));
      broadcastSync('riders');
      return jsonResponse({ success: true, riders });
    }
    if (queryAction === 'toggle_rider_status') {
      const pin = String(body.pin || body.riderPin || '').trim();
      const nextStatus = body.status || 'online';
      const riders = readJsonArray(RIDERS_KEY, getDemoRiders()).map(r =>
        String(r.pin) === pin ? { ...r, status: nextStatus } : r
      );
      localStorage.setItem(RIDERS_KEY, JSON.stringify(riders));
      broadcastSync('riders');
      return jsonResponse({ success: true, riders });
    }
    if (queryAction === 'settle_rider_cash') {
      const pin = String(body.pin || body.riderPin || '').trim();
      const settledAt = body.cashSettledAt || new Date().toISOString();
      const riders = readJsonArray(RIDERS_KEY, getDemoRiders()).map(r =>
        String(r.pin) === pin
          ? { ...r, cashSettledAt: settledAt, cash_settled_at: settledAt, cashHandoverStatus: 'settled', cashHandoverAmount: 0 }
          : r
      );
      localStorage.setItem(RIDERS_KEY, JSON.stringify(riders));
      broadcastSync('cash_settled', { riderPin: pin });
      return jsonResponse({ success: true, settledAt });
    }
    if (queryAction === 'record_rider_payout') {
      const pin = String(body.pin || body.riderPin || '').trim();
      const amount = Number(body.amount || 0);
      const paidAt = new Date().toISOString();
      const riders = readJsonArray(RIDERS_KEY, getDemoRiders()).map(r =>
        String(r.pin) === pin
          ? { ...r, payoutPaidAt: paidAt, payout_paid_at: paidAt, payoutAmountPaid: (Number(r.payoutAmountPaid) || 0) + amount }
          : r
      );
      localStorage.setItem(RIDERS_KEY, JSON.stringify(riders));
      broadcastSync('payout_paid', { riderPin: pin, amount });
      return jsonResponse({ success: true, paidAt });
    }
    if (['save_dish', 'add_dish', 'update_dish', 'toggle_stock', 'restock_daily', 'delete_dish', 'save_category', 'add_category', 'update_category', 'delete_category', 'save_category_images'].includes(queryAction)) {
      if (queryAction === 'toggle_stock' && body.dishId) {
        const dishes = readJsonArray(DISHES_KEY, []).map(d =>
          String(d.id) === String(body.dishId) ? { ...d, inStock: body.inStock !== false } : d
        );
        localStorage.setItem(DISHES_KEY, JSON.stringify(dishes));
      }
      return jsonResponse({ success: true });
    }
    if (queryAction === 'clear_orders') {
      localStorage.setItem(ORDERS_KEY, JSON.stringify([]));
      broadcastSync('orders');
      return jsonResponse({ success: true });
    }
    if (queryAction === 'reset_defaults' || queryAction === 'reset_business_data') {
      localStorage.setItem(ORDERS_KEY, JSON.stringify(getDemoOrders()));
      localStorage.setItem(RIDERS_KEY, JSON.stringify(getDemoRiders()));
      broadcastSync('orders');
      broadcastSync('riders');
      return jsonResponse({ success: true });
    }
    return jsonResponse({ success: true });
  }

  // 4. Order Actions & Sync
  if (path === '/api/order-action') {
    const action = body.action || '';
    const orders = readJsonArray(ORDERS_KEY, getDemoOrders());
    const riders = readJsonArray(RIDERS_KEY, getDemoRiders());
    const norm = (v) => String(v || '').trim().replace(/^#/, '');

    if (action === 'sync_orders' || action === 'kitchen_poll') {
      return jsonResponse({ success: true, orders, version: Date.now(), isOpen: true });
    }
    if (action === 'sync_rider_profile') {
      return jsonResponse({ success: true, riders });
    }
    if (action === 'set_rider_duty') {
      const pin = String(body.riderPin || body.pin || '').trim();
      const status = body.status === 'offline' ? 'offline' : 'online';
      const updatedRiders = riders.map(r => (String(r.pin) === pin ? { ...r, status } : r));
      localStorage.setItem(RIDERS_KEY, JSON.stringify(updatedRiders));
      broadcastSync('rider_duty_updated', { riderId: `rider-${pin}`, status });
      return jsonResponse({ success: true, status, riders: updatedRiders });
    }
    if (action === 'set_rider_avatar') {
      const pin = String(body.riderPin || body.pin || '').trim();
      const resolvedAvatar = resolveDemoAssetUrl(body.avatarImg || body.avatar_img || '');
      const updatedRiders = riders.map(r => (String(r.pin) === pin ? { ...r, avatarImg: resolvedAvatar } : r));
      localStorage.setItem(RIDERS_KEY, JSON.stringify(updatedRiders));
      broadcastSync('riders');
      return jsonResponse({ success: true, avatarImg: resolvedAvatar, riders: updatedRiders });
    }
    if (action === 'request_cash_handover') {
      const pin = String(body.riderPin || body.pin || '').trim();
      const amount = Number(body.amount || 0);
      const updatedRiders = riders.map(r =>
        String(r.pin) === pin
          ? { ...r, cashHandoverStatus: 'pending_owner_approval', cashHandoverAmount: amount, cashHandoverRequestedAt: new Date().toISOString() }
          : r
      );
      localStorage.setItem(RIDERS_KEY, JSON.stringify(updatedRiders));
      broadcastSync('cash_handover_requested', { riderPin: pin, amount });
      return jsonResponse({ success: true });
    }
    if (['update_status', 'assign_order', 'claim_order', 'release_rider', 'rider_drop_order', 'cancel_order'].includes(action)) {
      const targetId = norm(body.orderId || body.id);
      let updatedOrder = null;
      const nextOrders = orders.map(o => {
        if (norm(o.id) !== targetId) return o;
        const copy = { ...o };
        if (action === 'update_status') {
          if (body.status) copy.status = body.status;
          if (body.statusLabel) copy.statusLabel = body.statusLabel;
          if (typeof body.stepIndex === 'number') copy.stepIndex = body.stepIndex;
          if (body.deliveredAt) copy.deliveredAt = new Date(Number(body.deliveredAt) || Date.now()).toISOString();
          if (body.cancellationReason) copy.cancellationReason = body.cancellationReason;
          if (typeof body.cashCollected === 'number') {
            copy.cashCollected = body.cashCollected;
            copy.cash_collected = body.cashCollected;
          }
          if (body.paymentStatus) copy.paymentStatus = body.paymentStatus;
          if (body.doorstepUpi) copy.doorstepUpi = body.doorstepUpi;
          if (typeof body.isPaidOnline === 'boolean') copy.isPaidOnline = body.isPaidOnline;
          copy.alarmAcknowledged = true;
        } else if (action === 'assign_order' || action === 'claim_order') {
          copy.assignedRiderPin = body.riderPin || copy.assignedRiderPin;
          copy.assigned_rider_pin = copy.assignedRiderPin;
          copy.assignedRiderName = body.riderName || copy.assignedRiderName || 'Delivery Partner';
          copy.assigned_rider_name = copy.assignedRiderName;
          if (body.status) copy.status = body.status;
          copy.assignedAt = new Date().toISOString();
        } else if (action === 'release_rider' || action === 'rider_drop_order') {
          copy.assignedRiderPin = null;
          copy.assigned_rider_pin = null;
          copy.assignedRiderName = null;
          copy.assigned_rider_name = null;
          copy.status = 'ready_for_pickup';
          copy.statusLabel = 'Ready to Dispatch';
          copy.stepIndex = 2;
        } else if (action === 'cancel_order') {
          copy.status = 'cancelled';
          copy.statusLabel = 'Cancelled';
          copy.stepIndex = -1;
          copy.cancellationReason = body.cancellationReason || body.reason || 'Cancelled by Kitchen';
        }
        updatedOrder = copy;
        return copy;
      });
      localStorage.setItem(ORDERS_KEY, JSON.stringify(nextOrders));
      broadcastSync('orders', { action, orderId: body.orderId || body.id });
      return jsonResponse({ success: true, order: updatedOrder, orders: nextOrders });
    }
    return jsonResponse({ success: true, orders });
  }

  // 5. Doorstep Cashfree QR / Payment simulation
  if (path === '/api/cashfree-generate-qr') {
    const amount = Number(body.amount || 100);
    const ordId = String(body.orderId || 'QB-DEMO').replace('#', '');
    const upiUri = `upi://pay?pa=saveraparadise@okicici&pn=Savera%20Paradise&am=${amount.toFixed(2)}&cu=INR&tn=${encodeURIComponent('Order ' + ordId)}`;
    return jsonResponse({
      success: true,
      isMock: true,
      isCashfreeQr: true,
      orderId: ordId,
      cfOrderId: `cf_demo_${ordId}`,
      paymentSessionId: `session_demo_${Date.now()}`,
      qrPayload: upiUri,
      upiIntentUri: upiUri
    });
  }

  if (path === '/api/cashfree-create-order') {
    return jsonResponse({
      success: true,
      isMock: true,
      paymentStatus: body.action === 'verify' ? 'PAID' : 'PENDING',
      paid: body.action === 'verify'
    });
  }

  if (path === '/api/cashfree-payout') {
    return jsonResponse({
      success: true,
      status: 'SUCCESS',
      transferId: body.transferId || `demo_payout_${Date.now()}`,
      message: 'Simulated instant UPI payout completed'
    });
  }

  // 6. R2 Media Gallery & Upload mocks
  if (path === '/api/r2-list') {
    return jsonResponse({
      success: true,
      files: [
        { key: 'dishes/chicken-biryani-plate.png', name: 'Chicken Dum Biryani Plate', url: `${DEMO_BASE}/chicken-biryani-plate.png` },
        { key: 'dishes/mutton-biryani-plate.png', name: 'Royal Mutton Biryani', url: `${DEMO_BASE}/mutton-biryani-plate.png` },
        { key: 'dishes/crispy-chicken.jpg', name: 'Crispy Chicken Special', url: `${DEMO_BASE}/images/crispy-chicken.jpg` },
        { key: 'dishes/plate-bbq.webp', name: 'Tandoori & Al-Faham Platter', url: `${DEMO_BASE}/images/intro/plate-bbq.webp` },
        { key: 'dishes/plate-kebab.webp', name: 'Charcoal Kabab Platter', url: `${DEMO_BASE}/images/intro/plate-kebab.webp` },
        { key: 'dishes/plate-seafood.webp', name: 'Coastal Seafood Specials', url: `${DEMO_BASE}/images/intro/plate-seafood.webp` }
      ]
    });
  }

  if (path === '/api/r2-upload') {
    return jsonResponse({
      success: true,
      key: `dishes/demo_${Date.now()}.jpg`,
      url: `${DEMO_BASE}/chicken-biryani-plate.png`
    });
  }

  if (path === '/api/r2-delete') {
    return jsonResponse({ success: true });
  }

  return null;
}

if (typeof window !== 'undefined') {
  ensureDemoSeedAndSession();

  // Fix logo links & apply dynamic client restaurant branding inside the portal DOM
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => applyBrandToDocument());
    } else {
      applyBrandToDocument();
    }
  }

  const origFetch = window.fetch ? window.fetch.bind(window) : null;
  if (origFetch) {
    window.fetch = async (input, init) => {
      const urlStr = typeof input === 'string' ? input : (input && input.url ? input.url : '');
      if (urlStr.startsWith('/api/') || urlStr.startsWith('/version.json') || urlStr.includes('/api/admin-') || urlStr.includes('/api/order-action') || urlStr.includes('/api/cashfree-') || urlStr.includes('/api/r2-')) {
        const mocked = await handleApiRequest(urlStr, init);
        if (mocked) return mocked;
      }
      return origFetch(input, init);
    };
  }
}
