/**
 * Sandboxed Local-First Supabase Client Mock for Portals Guide Demo.
 * Prevents any network traffic to Savera Paradise's live Supabase database
 * while satisfying every query builder and realtime channel method used by
 * Kitchen, Delivery, and Owner portals.
 */

export const isSupabaseConfigured = () => false;

const TABLE_TO_STORAGE_KEY = {
  orders: 'quickbite_orders',
  dishes: 'quickbite_dishes',
  categories: 'quickbite_categories',
  user_addresses: 'quickbite_user_addresses'
};

function readTableRows(table) {
  if (typeof localStorage === 'undefined') return [];
  try {
    if (table === 'store_settings') {
      const raw = localStorage.getItem('quickbite_settings');
      const settings = raw ? JSON.parse(raw) : {};
      return [
        { id: 'restaurant_config', settings },
        { id: 'main_settings', settings }
      ];
    }
    if (table === 'riders') {
      const raw = localStorage.getItem('quickbite_riders');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    }
    const key = TABLE_TO_STORAGE_KEY[table];
    if (!key) return [];
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeTableRows(table, rows) {
  if (typeof localStorage === 'undefined') return;
  try {
    if (table === 'store_settings') {
      const first = rows.find(r => r && r.settings) || rows[0];
      if (first && first.settings) {
        localStorage.setItem('quickbite_settings', JSON.stringify(first.settings));
      }
      return;
    }
    if (table === 'riders') {
      localStorage.setItem('quickbite_riders', JSON.stringify(rows));
      return;
    }
    const key = TABLE_TO_STORAGE_KEY[table];
    if (key) {
      localStorage.setItem(key, JSON.stringify(rows));
    }
  } catch {}
}

function getFieldValue(row, field) {
  if (!row || typeof row !== 'object') return undefined;
  if (field in row) return row[field];
  const camel = field.replace(/_([a-z])/g, (_, ch) => ch.toUpperCase());
  return row[camel];
}

function createQueryBuilder(table) {
  let op = 'select';
  let payload = null;
  let filters = [];
  let sortCol = null;
  let sortAsc = true;
  let rowLimit = null;
  let expectSingle = false;
  let expectMaybeSingle = false;
  let selectAfterWrite = false;

  function matchesRow(row) {
    return filters.every(fn => fn(row));
  }

  function execute() {
    let rows = readTableRows(table);

    if (op === 'select') {
      let result = rows.filter(matchesRow);
      if (sortCol) {
        result = [...result].sort((a, b) => {
          const av = getFieldValue(a, sortCol) ?? '';
          const bv = getFieldValue(b, sortCol) ?? '';
          if (av < bv) return sortAsc ? -1 : 1;
          if (av > bv) return sortAsc ? 1 : -1;
          return 0;
        });
      }
      if (typeof rowLimit === 'number' && rowLimit >= 0) {
        result = result.slice(0, rowLimit);
      }
      if (expectSingle) {
        return { data: result[0] || null, error: result[0] ? null : { message: 'Row not found' } };
      }
      if (expectMaybeSingle) {
        return { data: result[0] || null, error: null };
      }
      return { data: result, error: null };
    }

    if (op === 'insert') {
      const toInsert = Array.isArray(payload) ? payload : [payload];
      const next = [...rows, ...toInsert.filter(Boolean)];
      writeTableRows(table, next);
      return { data: selectAfterWrite ? toInsert : null, error: null };
    }

    if (op === 'upsert') {
      const toUpsert = Array.isArray(payload) ? payload : [payload];
      const next = [...rows];
      toUpsert.forEach(item => {
        if (!item) return;
        const idx = next.findIndex(r => r && item.id && String(r.id) === String(item.id));
        if (idx >= 0) next[idx] = { ...next[idx], ...item };
        else next.push(item);
      });
      writeTableRows(table, next);
      return { data: selectAfterWrite ? toUpsert : null, error: null };
    }

    if (op === 'update') {
      const updated = [];
      const next = rows.map(row => {
        if (!matchesRow(row)) return row;
        const merged = { ...row, ...(payload || {}) };
        updated.push(merged);
        return merged;
      });
      writeTableRows(table, next);
      return { data: updated, error: null };
    }

    if (op === 'delete') {
      const next = rows.filter(row => !matchesRow(row));
      writeTableRows(table, next);
      return { data: null, error: null };
    }

    return { data: [], error: null };
  }

  const builder = {
    select() {
      if (op !== 'select') selectAfterWrite = true;
      return builder;
    },
    insert(data) {
      op = 'insert';
      payload = data;
      return builder;
    },
    upsert(data) {
      op = 'upsert';
      payload = data;
      return builder;
    },
    update(data) {
      op = 'update';
      payload = data;
      return builder;
    },
    delete() {
      op = 'delete';
      return builder;
    },
    eq(col, val) {
      filters.push(row => String(getFieldValue(row, col) ?? '') === String(val ?? ''));
      return builder;
    },
    neq(col, val) {
      filters.push(row => String(getFieldValue(row, col) ?? '') !== String(val ?? ''));
      return builder;
    },
    in(col, values) {
      const set = new Set((Array.isArray(values) ? values : []).map(v => String(v ?? '')));
      filters.push(row => set.has(String(getFieldValue(row, col) ?? '')));
      return builder;
    },
    or(expr) {
      const parts = String(expr || '').split(',').map(s => s.trim()).filter(Boolean);
      filters.push(row =>
        parts.some(p => {
          const eqIdx = p.indexOf('.eq.');
          if (eqIdx === -1) return true;
          const col = p.slice(0, eqIdx);
          const val = p.slice(eqIdx + 4);
          return String(getFieldValue(row, col) ?? '') === String(val);
        })
      );
      return builder;
    },
    order(col, opts = {}) {
      sortCol = col;
      sortAsc = opts?.ascending !== false;
      return builder;
    },
    limit(n) {
      rowLimit = Number(n);
      return builder;
    },
    single() {
      expectSingle = true;
      return Promise.resolve(execute());
    },
    maybeSingle() {
      expectMaybeSingle = true;
      return Promise.resolve(execute());
    },
    then(resolve, reject) {
      return Promise.resolve(execute()).then(resolve, reject);
    }
  };

  return builder;
}

function createDemoChannel(name) {
  let bc = null;
  const listeners = [];
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      bc = new BroadcastChannel('quickbite_supabase_demo_' + String(name || 'default'));
      bc.onmessage = (ev) => {
        const msg = ev.data;
        if (!msg) return;
        listeners.forEach(l => {
          if (l.type === 'broadcast' && (!l.event || l.event === msg.event)) {
            try { l.cb(msg); } catch {}
          }
        });
      };
    }
  } catch {}

  const ch = {
    name,
    state: 'joined',
    on(type, filter, cb) {
      const event = typeof filter === 'object' ? filter?.event : null;
      listeners.push({ type, event, cb });
      return ch;
    },
    subscribe(statusCb) {
      ch.state = 'joined';
      if (typeof statusCb === 'function') {
        setTimeout(() => {
          try { statusCb('SUBSCRIBED'); } catch {}
        }, 10);
      }
      return ch;
    },
    async send(msg) {
      try { bc?.postMessage(msg); } catch {}
      return 'ok';
    },
    async unsubscribe() {
      ch.state = 'closed';
      try { bc?.close(); } catch {}
      return 'ok';
    }
  };
  return ch;
}

export const supabase = {
  from(table) {
    return createQueryBuilder(table);
  },
  channel(name) {
    return createDemoChannel(name);
  },
  async removeChannel(ch) {
    if (ch && typeof ch.unsubscribe === 'function') {
      await ch.unsubscribe();
    }
    return 'ok';
  },
  auth: {
    async getSession() {
      return { data: { session: null }, error: null };
    },
    onAuthStateChange() {
      return { data: { subscription: { unsubscribe: () => {} } } };
    }
  }
};
