/* Converted from src/services/db.js (ES module -> classic script). Logic unchanged. */
(function (BI) {
'use strict';
/**
 * IndexedDB persistence layer (browser-only, free, no backend).
 * Database 'benthic-intel', version 1. Each store uses 'id' as its key path.
 * Every record also carries createdAt and updatedAt ISO timestamps.
 */
const DB_NAME = 'benthic-intel';
const DB_VERSION = 1;
const STORES = ['expeditions', 'sightings', 'catches', 'reports', 'lookups'];

let dbPromise = null;

function openDb() {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new Error('This browser does not support IndexedDB, so records cannot be saved.'));
  }
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        for (const name of STORES) {
          if (!db.objectStoreNames.contains(name)) {
            db.createObjectStore(name, { keyPath: 'id' });
          }
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => {
        dbPromise = null;
        reject(request.error || new Error('Could not open the local database.'));
      };
    });
  }
  return dbPromise;
}

function run(storeName, mode, operation) {
  return openDb().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, mode);
        const store = tx.objectStore(storeName);
        let result;
        const request = operation(store);
        if (request) request.onsuccess = () => (result = request.result);
        tx.oncomplete = () => resolve(result);
        tx.onerror = () => reject(tx.error || new Error('Local database write failed.'));
        tx.onabort = () => reject(tx.error || new Error('Local database transaction was aborted.'));
      })
  );
}

function newId(prefix = 'rec') {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
}

async function listRecords(storeName) {
  const rows = (await run(storeName, 'readonly', (s) => s.getAll())) || [];
  return rows.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
}

async function countRecords(storeName) {
  return (await run(storeName, 'readonly', (s) => s.count())) || 0;
}

function addRecord(storeName, data) {
  const now = new Date().toISOString();
  const record = { id: newId(storeName.slice(0, 3)), createdAt: now, updatedAt: now, ...data };
  return run(storeName, 'readwrite', (s) => s.put(record)).then(() => record);
}

function updateRecord(storeName, id, data) {
  return run(storeName, 'readwrite', (s) => {
    const read = s.get(id);
    read.onsuccess = () => {
      const existing = read.result;
      if (!existing) return;
      s.put({ ...existing, ...data, id, updatedAt: new Date().toISOString() });
    };
    return null;
  });
}

function removeRecord(storeName, id) {
  return run(storeName, 'readwrite', (s) => s.delete(id));
}

function clearStore(storeName) {
  return run(storeName, 'readwrite', (s) => s.clear());
}

/** Inserts starter records only when the store is empty. */
async function seedIfEmpty(storeName, seedRows) {
  if (!seedRows.length) return false;
  const count = await countRecords(storeName);
  if (count > 0) return false;
  const now = new Date().toISOString();
  await run(storeName, 'readwrite', (s) => {
    for (const row of seedRows) s.put({ createdAt: now, updatedAt: now, ...row });
    return null;
  });
  return true;
}

BI.db = { DB_NAME, DB_VERSION, STORES, openDb, newId, listRecords, countRecords, addRecord, updateRecord, removeRecord, clearStore, seedIfEmpty };
})((window.BI = window.BI || {}));
