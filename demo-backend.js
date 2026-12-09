// ============================================================================
// DEMO BACKEND — an in-memory stand-in for Firebase (Auth + Firestore compat API)
// ----------------------------------------------------------------------------
// The production app runs on Firebase (Hosting, Firestore, Google sign-in).
// For this portfolio demo the same app code talks to this small fake instead,
// so the site runs as plain static files (e.g. GitHub Pages) with no account,
// no keys and no real data. Every record comes from demo-data.js and is
// fictitious. Changes made while clicking around live only in memory and
// reset when the page is reloaded.
// ============================================================================
(function () {
  'use strict';

  const DEMO_USER = {
    uid: 'demo-admin',
    email: 'demo.admin@example.com',
    displayName: 'Demo Admin',
    emailVerified: true,
    reload: async () => {},
    getIdToken: async () => 'demo-token',
    updateProfile: async () => {},
    sendEmailVerification: async () => {},
  };

  // ---------- storage ----------
  const store = new Map();                 // "collection/doc[/sub/doc…]" → data
  const docListeners = new Set();          // {path, next}
  const colListeners = new Set();          // {col, run}
  const isDel = v => v && typeof v === 'object' && v.__demoFieldValue === 'delete';
  const isPlain = v => v && typeof v === 'object' && !Array.isArray(v) && !isDel(v);
  const clone = v => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
  let seeded = false;
  function ensureSeed() {
    if (seeded) return;
    seeded = true;
    try { if (typeof window.DEMO_SEED === 'function') window.DEMO_SEED((path, data) => store.set(path, clone(data))); }
    catch (e) { console.error('Demo data could not be generated', e); }
  }

  function stripDeletes(o) {
    if (!isPlain(o)) return o;
    Object.keys(o).forEach(k => { if (isDel(o[k])) delete o[k]; else if (isPlain(o[k])) stripDeletes(o[k]); });
    return o;
  }
  function deepMerge(target, src) {
    Object.keys(src).forEach(k => {
      const v = src[k];
      if (isDel(v)) delete target[k];
      else if (isPlain(v) && isPlain(target[k])) deepMerge(target[k], v);
      else target[k] = isPlain(v) ? stripDeletes(clone(v)) : clone(v);
    });
    return target;
  }
  function setPath(obj, segs, val) {
    let o = obj;
    for (let i = 0; i < segs.length - 1; i++) { if (!isPlain(o[segs[i]])) o[segs[i]] = {}; o = o[segs[i]]; }
    const last = segs[segs.length - 1];
    if (isDel(val)) delete o[last]; else o[last] = isPlain(val) ? stripDeletes(clone(val)) : clone(val);
  }
  const getPath = (obj, field) => String(field).split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
  const parentOf = path => path.split('/').slice(0, -1).join('/');

  function snap(path) {
    const data = store.get(path);
    const id = path.split('/').pop();
    return { id, ref: docRef(path), exists: data !== undefined, data: () => clone(data), get: f => clone(getPath(data, f)), metadata: { hasPendingWrites: false, fromCache: false } };
  }
  function notify(path) {
    setTimeout(() => {
      docListeners.forEach(l => { if (l.path === path) l.next(snap(path)); });
      const col = parentOf(path);
      colListeners.forEach(l => { if (l.col === col) l.run(); });
    }, 0);
  }

  class FieldPath { constructor(...segs) { this.segs = segs; } }
  const FieldValue = {
    delete: () => ({ __demoFieldValue: 'delete' }),
    serverTimestamp: () => new Date().toISOString(),
  };

  // ---------- documents ----------
  function docRef(path) {
    return {
      id: path.split('/').pop(),
      path,
      async get() { ensureSeed(); return snap(path); },
      async set(data, opts) {
        ensureSeed();
        const cur = store.get(path);
        const next = opts && opts.merge && cur ? deepMerge(clone(cur), data || {}) : stripDeletes(clone(data || {}));
        store.set(path, next); notify(path);
      },
      async update(...args) {
        ensureSeed();
        const cur = store.get(path);
        if (cur === undefined) throw { code: 'not-found', message: 'No document to update: ' + path };
        const next = clone(cur);
        if (args.length === 1 && !(args[0] instanceof FieldPath)) Object.entries(args[0] || {}).forEach(([k, v]) => setPath(next, k.split('.'), v));
        else for (let i = 0; i < args.length; i += 2) { const f = args[i]; setPath(next, f instanceof FieldPath ? f.segs : String(f).split('.'), args[i + 1]); }
        store.set(path, next); notify(path);
      },
      async delete() { ensureSeed(); store.delete(path); notify(path); },
      onSnapshot(next, onErr) {
        ensureSeed();
        const l = { path, next: s => { try { next(s); } catch (e) { console.error(e); if (onErr) onErr(e); } } };
        docListeners.add(l);
        setTimeout(() => l.next(snap(path)), 0);
        return () => docListeners.delete(l);
      },
      collection: c => colRef(path + '/' + c),
    };
  }

  // ---------- collections & queries ----------
  const OPS = {
    '==': (a, b) => a === b, '!=': (a, b) => a !== b, '<': (a, b) => a < b, '<=': (a, b) => a <= b, '>': (a, b) => a > b, '>=': (a, b) => a >= b,
    in: (a, b) => (b || []).includes(a), 'not-in': (a, b) => !(b || []).includes(a),
    'array-contains': (a, b) => Array.isArray(a) && a.includes(b),
    'array-contains-any': (a, b) => Array.isArray(a) && (b || []).some(x => a.includes(x)),
  };
  function colRef(col, q) {
    q = q || { where: [], order: [], limit: null };
    const run = () => {
      ensureSeed();
      const depth = col.split('/').length + 1;
      let docs = [...store.keys()].filter(p => p.split('/').length === depth && parentOf(p) === col)
        .filter(p => q.where.every(([f, op, v]) => (OPS[op] || (() => true))(getPath(store.get(p), f), v)))
        .map(snap);
      q.order.forEach(([f, dir]) => docs.sort((a, b) => { const x = getPath(a.data(), f), y = getPath(b.data(), f); return (x > y ? 1 : x < y ? -1 : 0) * (dir === 'desc' ? -1 : 1); }));
      if (q.limit) docs = docs.slice(0, q.limit);
      return { docs, size: docs.length, empty: !docs.length, forEach: fn => docs.forEach(fn), docChanges: () => docs.map(d => ({ type: 'added', doc: d })) };
    };
    return {
      id: col.split('/').pop(),
      path: col,
      where: (f, op, v) => colRef(col, { ...q, where: [...q.where, [f, op, v]] }),
      orderBy: (f, dir) => colRef(col, { ...q, order: [...q.order, [f, dir]] }),
      limit: n => colRef(col, { ...q, limit: n }),
      doc: id => docRef(col + '/' + (id || 'auto_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8))),
      async add(data) { const r = docRef(col + '/auto_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8)); await r.set(data); return r; },
      async get() { return run(); },
      onSnapshot(next) { const l = { col, run: () => next(run()) }; colListeners.add(l); setTimeout(l.run, 0); return () => colListeners.delete(l); },
    };
  }

  function batch() {
    const ops = [];
    return {
      set(ref, d, o) { ops.push(() => ref.set(d, o)); return this; },
      update(ref, ...a) { ops.push(() => ref.update(...a)); return this; },
      delete(ref) { ops.push(() => ref.delete()); return this; },
      async commit() { for (const op of ops) await op(); },
    };
  }

  const firestoreInstance = { doc: docRef, collection: colRef, batch, settings() {}, enablePersistence: async () => {} };
  const authInstance = {
    currentUser: DEMO_USER,
    onAuthStateChanged(cb) { setTimeout(() => cb(DEMO_USER), 0); return () => {}; },
    async signOut() { /* the demo always stays signed in as the demo admin */ },
    async signInWithPopup() { return { user: DEMO_USER }; },
    async signInWithRedirect() {},
    async signInWithEmailAndPassword() { return { user: DEMO_USER }; },
    async createUserWithEmailAndPassword() { return { user: DEMO_USER }; },
    async sendPasswordResetEmail() {},
  };
  function GoogleAuthProvider() { this.setCustomParameters = () => {}; }

  window.firebase = {
    apps: [],
    initializeApp(cfg) { this.apps.push(cfg); return {}; },
    firestore: Object.assign(() => firestoreInstance, { FieldPath, FieldValue }),
    auth: Object.assign(() => authInstance, { GoogleAuthProvider }),
  };
  window.DEMO_MODE = true;
})();
