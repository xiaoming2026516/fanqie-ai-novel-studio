/* 轻量 IndexedDB 键值存储：百万字工程的主存储，localStorage 仅作兼容镜像 */
(function () {
  'use strict';
  const DB_NAME = 'fanqie_novel_studio_db';
  const STORE = 'kv';
  const VERSION = 1;
  let dbPromise = null;

  function open() {
    if (!window.indexedDB) return Promise.reject(new Error('当前浏览器不支持 IndexedDB'));
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error('打开本地数据库失败'));
      req.onblocked = () => reject(new Error('本地数据库被其他标签页占用'));
    });
    return dbPromise;
  }

  async function get(key) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readonly');
      const req = tx.objectStore(STORE).get(key);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error('读取本地数据库失败'));
    });
  }

  async function set(key, value) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(value, key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error || new Error('写入本地数据库失败'));
      tx.onabort = () => reject(tx.error || new Error('写入本地数据库被中止'));
    });
  }

  window.FanqieDB = { get, set, available: function () { return !!window.indexedDB; } };
})();
