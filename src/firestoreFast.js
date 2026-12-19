import { getDocs, getDocsFromCache, getDoc, getDocFromCache } from 'firebase/firestore';

// Firestore applies a write to the on-device copy at once and syncs it to the server in the
// background (also after being offline). Waiting for the server only makes the screen hang on
// a weak signal, so screens close right away and only a real failure is shown.
export const runInBackground = (promise, label = 'Could not save') => {
  promise.catch((err) => {
    console.error(label, err);
    alert(`${label}: ${err.message}`);
  });
  return promise;
};

const withTimeout = (promise, ms) =>
  new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('timeout')), ms);
    promise.then((v) => { clearTimeout(t); resolve(v); }, (e) => { clearTimeout(t); reject(e); });
  });

// Reads from the server, but if that is slow (weak signal) or fails, uses the copy already on
// the phone instead of making the person wait.
export const fastGetDocs = async (q, ms = 3500) => {
  try {
    return await withTimeout(getDocs(q), ms);
  } catch (err) {
    try {
      return await getDocsFromCache(q);
    } catch (cacheErr) {
      return await getDocs(q); // nothing cached yet: wait for the server after all
    }
  }
};

export const fastGetDoc = async (ref, ms = 3500) => {
  try {
    return await withTimeout(getDoc(ref), ms);
  } catch (err) {
    try {
      return await getDocFromCache(ref);
    } catch (cacheErr) {
      return await getDoc(ref);
    }
  }
};
