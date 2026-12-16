/*
 * Core: global namespace, escaping, global state store (replaces the React Context API),
 * persisted local state (replaces useLocalStore), IndexedDB list controller (replaces
 * useIndexedStore) and the animated number helper (replaces the CountUp hook).
 * Loaded first. Plain browser JavaScript, no build step, no modules.
 */
(function (BI) {
  'use strict';

  BI.modules = {};   // module definitions, keyed by module number 1 to 16
  BI.pages = {};     // page renderers: home, group, module, about, notFound

  /** Escapes text for safe insertion into HTML. Every user-entered value goes through this. */
  BI.esc = function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  };

  BI.$ = (selector, root = document) => root.querySelector(selector);
  BI.$$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  BI.reducedMotion = function reducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  };

  // ---------- localStorage helpers (safe read and write, like the original hook) ----------
  function readLS(key, initial) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw === null ? initial : JSON.parse(raw);
    } catch {
      return initial;
    }
  }

  function writeLS(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage full or unavailable: keep the in-memory value */
    }
  }

  /** A value persisted to localStorage. Returns { get, set }; set accepts a value or an updater. */
  BI.localState = function localState(key, initial) {
    let value = readLS(key, initial);
    writeLS(key, value);
    return {
      get: () => value,
      set(next) {
        value = typeof next === 'function' ? next(value) : next;
        writeLS(key, value);
      },
    };
  };

  // ---------- Global store (the OceanContext equivalent) ----------
  // Shared values: depth units, favourites, pledges, followed coastal areas and online status.
  const prefs = readLS('bi:prefs', { units: 'metric' }) || {};
  const state = {
    units: prefs.units || 'metric',
    favourites: readLS('bi:favourites', []),
    pledges: readLS('bi:pledges', []),
    followed: readLS('bi:followed', []),
    online: typeof navigator === 'undefined' ? true : navigator.onLine,
  };
  const listeners = new Set();

  function persist(keys) {
    if (keys.includes('units')) writeLS('bi:prefs', { units: state.units });
    if (keys.includes('favourites')) writeLS('bi:favourites', state.favourites);
    if (keys.includes('pledges')) writeLS('bi:pledges', state.pledges);
    if (keys.includes('followed')) writeLS('bi:followed', state.followed);
  }

  BI.store = {
    state,
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    set(patch) {
      const changed = Object.keys(patch).filter((k) => state[k] !== patch[k]);
      if (!changed.length) return;
      Object.assign(state, patch);
      persist(changed);
      listeners.forEach((fn) => {
        try {
          fn(state, changed);
        } catch (err) {
          console.error(err);
        }
      });
    },
    /** Adds the id to the list if it is missing, removes it if it is present. */
    toggleIn(key, id) {
      const list = state[key];
      BI.store.set({ [key]: list.includes(id) ? list.filter((x) => x !== id) : [...list, id] });
    },
  };

  // ---------- IndexedDB list controller (the useIndexedStore equivalent) ----------
  /**
   * @param {string} storeName  one of the stores in js/services/db.js
   * @param {Array}  seed       starter rows, inserted only while the store is empty
   * @param {Function} onChange called with the controller after every state change
   */
  BI.indexedStore = function indexedStore(storeName, seed, onChange) {
    const ctl = { items: [], loading: true, error: null, destroyed: false };
    const notify = () => {
      if (!ctl.destroyed && onChange) onChange(ctl);
    };
    ctl.reload = async function reload() {
      ctl.loading = true;
      ctl.error = null;
      notify();
      try {
        ctl.items = await BI.db.listRecords(storeName);
      } catch (err) {
        ctl.error = err.message || 'Could not read local data.';
      } finally {
        ctl.loading = false;
        notify();
      }
    };
    ctl.init = async function init() {
      try {
        await BI.db.seedIfEmpty(storeName, seed);
      } catch {
        /* seeding is optional; reload reports any real storage error */
      }
      if (!ctl.destroyed) await ctl.reload();
    };
    ctl.add = async (data) => {
      await BI.db.addRecord(storeName, data);
      await ctl.reload();
    };
    ctl.update = async (id, data) => {
      await BI.db.updateRecord(storeName, id, data);
      await ctl.reload();
    };
    ctl.remove = async (id) => {
      await BI.db.removeRecord(storeName, id);
      await ctl.reload();
    };
    ctl.destroy = () => {
      ctl.destroyed = true;
    };
    return ctl;
  };

  // ---------- Animated numbers (the CountUp equivalent) ----------
  /**
   * Animates an element's text from 0 to target with an ease-out cubic curve.
   * Like the original hook, every change of target animates again from 0.
   * Reduced-motion users see the final value at once.
   */
  BI.countTo = function countTo(el, target, opts = {}) {
    const { decimals = 0, suffix = '', duration = 900 } = opts;
    const fmt = (v) => BI.fmt.formatNumber(v, decimals) + suffix;
    const num = Number(target);
    cancelAnimationFrame(el._biRaf);
    if (!Number.isFinite(num) || BI.reducedMotion()) {
      el.textContent = fmt(Number.isFinite(num) ? num : 0);
      return;
    }
    el.textContent = fmt(0);
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = fmt(num * eased);
      if (t < 1) el._biRaf = requestAnimationFrame(tick);
    };
    el._biRaf = requestAnimationFrame(tick);
  };

  /** Starts every [data-count] element inside root. Markup: <span data-count="25" data-suffix="%"></span> */
  BI.hydrateCounts = function hydrateCounts(root) {
    root.querySelectorAll('[data-count]').forEach((el) => {
      BI.countTo(el, Number(el.dataset.count), {
        decimals: Number(el.dataset.decimals || 0),
        suffix: el.dataset.suffix || '',
      });
    });
  };
})((window.BI = window.BI || {}));
