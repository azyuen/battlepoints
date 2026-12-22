import {endpoint,request} from './parent-api.mjs';
// Dragonbound cloud saves. The game remains fully playable with local storage only.
// Firebase configuration is public web-app metadata; access is enforced by Firestore rules.
const CONFIG = Object.freeze({
  apiKey: 'AIzaSyBYmstrncTgHKtlsEJzenJclTPSG9cUBcE',
  authDomain: 'dragonbound-bp.firebaseapp.com',
  projectId: 'dragonbound-bp',
  storageBucket: 'dragonbound-bp.firebasestorage.app',
  messagingSenderId: '143133114816',
  appId: '1:143133114816:web:e0f62dbfca13515789c825'
});
const CDN = 'https://www.gstatic.com/firebasejs/13.4.0/';
const MAX_SAVE_BYTES = 850000;
const safe = v => String(v ?? '').replace(/[&<>"']/g, c =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const messageFor = e => {
  const code = e?.code || '';
  if (code === 'auth/unauthorized-domain') return 'Add azyuen.github.io in Firebase Authentication → Settings → Authorized domains.';
  if (code === 'auth/popup-blocked') return 'Allow pop-ups for this website, then try Google sign-in again.';
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return 'Sign-in cancelled.';
  if (code === 'permission-denied' || code === 'firestore/permission-denied') return 'Firestore access denied. Create the database and publish the security rules in FIREBASE_SETUP.md.';
  if (!navigator.onLine) return 'Offline: progress stays saved on this device.';
  return 'Cloud connection failed. Your browser save is safe. ' + (e?.message || code || '');
};
function summary(payload) {
  try {
    const p = JSON.parse(payload);
    return (p.name || 'Explorer') + ' · ' + (Number(p.xp) || 0) + ' XP · ' + (Number(p.bp)||0) + ' BP · ' + (p.english?.log?.length||0) + ' English responses';
  } catch { return 'Unreadable profile'; }
}
// Existing saves are never silently replaced with a different cloud save.
export function createCloudSave({read, apply, verify, clearDevice, prepareClearDevice, onStatusChange}) {
  let unsubscribe;
  let ui = null, uiMode = 'profile', auth = null, store = null, Auth = null, Fire = null;
  let account = null, enabled = false, conflict = null, revision = null;
  let loading = false, busy = false, pending = null, timer = null, generation = 0, activeUpload = null, signingOut = false;
  let status = 'Checking Firebase connection…';
  const paint = () => {
    onStatusChange?.({signedIn:!!account,enabled,conflict:conflict!==null,busy:busy||signingOut,message:status});
    if (!ui || !ui.isConnected) return;
    const onboarding = uiMode === 'onboarding';
    let html = onboarding
      ? '<div class="opening-cloud-heading"><span class="opening-cloud-emblem" aria-hidden="true">☁</span><div><h2>Save your adventure</h2><p>Sign in now to keep your character and progress across devices.</p></div></div>'
      : '<h2>Google sign-in & cloud saves</h2><p class="meta">Guest play always saves on this device. Sign in to back up and restore your character on other devices.</p>';
    if (!auth) {
      html += '<p class="meta" role="status">' + safe(status) + '</p>';
      if (!loading) html += '<div class="actions"><button type="button" data-cloud="retry">Retry connection</button></div>';
    } else if (!account) {
      html += '<div class="actions"><button type="button" class="primary opening-google-button" data-cloud="login"><span class="google-letter" aria-hidden="true">G</span> Continue with Google</button></div>';
      html += '<p class="meta" role="status">' + safe(status) + '</p>';
      if (onboarding) html += '<p class="meta opening-guest-note">Or create your hero below to play as a guest. You can sign in later.</p>';
    } else {
      html += '<p>Google connected: <strong>' + safe(account.displayName || account.email || 'Google account') + '</strong></p>';
      html += '<p role="status">' + safe(status) + '</p>';
      if (conflict !== null) {
        html += '<p><strong>Choose which progress to keep:</strong></p>';
        html += '<p>This device: ' + safe(summary(read())) + '<br>Cloud: ' + safe(summary(conflict)) + '</p>';
        html += '<div class="actions"><button type="button" class="primary" data-cloud="use-cloud">Restore cloud save to this device</button>';
        html += '<button type="button" data-cloud="use-device">Upload this device save to cloud</button></div>';
        html += '<p class="meta">Export your current save first if you want an extra backup. Nothing will be overwritten until you choose.</p>';
      } else if (enabled) {
        html += '<div class="actions"><button type="button" data-cloud="sync" ' + (busy ? 'disabled' : '') + '>Sync now</button></div>';
      } else {
        html += '<div class="actions"><button type="button" data-cloud="reload">Check cloud again</button></div>';
      }
      if (onboarding) {
        html += '<div class="actions"><button type="button" data-cloud="logout">Use guest mode instead</button></div>';
      } else {
        html += '<div class="actions school-signout-actions"><button type="button" class="primary" data-cloud="logout-clear" ' + (signingOut ? 'disabled' : '') + '>Sign out &amp; clear this device</button>';
        html += '<button type="button" data-cloud="logout" ' + (signingOut ? 'disabled' : '') + '>Sign out (keep local save)</button></div>';
        html += '<p class="meta">On a shared or school computer, clear the device after your progress is backed up. This does not sign you out of Google in the browser itself.</p>';
      }
    }
    ui.innerHTML = html;
    for (const b of ui.querySelectorAll('[data-cloud]')) {
      b.addEventListener('click', () => {
        const action = b.dataset.cloud;
        if (action === 'retry') void connect();
        if (action === 'login') signIn();
        if (action === 'logout') void signOutUser();
        if (action === 'logout-clear') void signOutUser({clearAfter:true});
        if (action === 'reload') void inspect(account?.uid, generation);
        if (action === 'use-cloud') useCloud();
        if (action === 'use-device') useDevice();
        if (action === 'sync') { pending = read(); queue(0); }
      });
    }
  };
  function queue(delay = 1600) {
    if (!enabled || !account || conflict !== null) return;
    clearTimeout(timer);
    timer = setTimeout(() => {
      activeUpload = upload();
      void activeUpload.finally(() => { activeUpload = null; });
    }, delay);
  }
  async function upload() {
    if (busy || !enabled || !account || !pending) return;
    const payload = pending;
    if (new TextEncoder().encode(payload).length > MAX_SAVE_BYTES) {
      status = 'This save is too large for one Firestore document. Export your backup; cloud upload paused.';
      paint();
      return;
    }
    busy = true;
    let completed = false;
    pending = null;
    const uid = account.uid, previous = revision;
    const newRevision = globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2);
    const ref = Fire.doc(store, 'players', uid);
    status = 'Saving to cloud…';
    paint();
    try {
      // A transaction detects saves updated by another device; never blindly overwrite them.
      await Fire.runTransaction(store, async transaction => {
        const snapshot = await transaction.get(ref);
        const serverRevision = snapshot.exists() ? snapshot.data().rev || null : null;
        if (serverRevision !== previous) {
          const error = new Error('Cloud save was updated by another device');
          error.code = 'dragonbound/save-conflict';
          throw error;
        }
        transaction.set(ref, {schema:1, payload, rev:newRevision, updatedAt:Fire.serverTimestamp()});
      });
      if (account?.uid !== uid) return;
      revision = newRevision;
      completed = true;
      status = 'Cloud saved. Changes sync automatically.';
      if (read() !== payload) pending = read();
    } catch (error) {
      if (account?.uid !== uid) return;
      pending = read();
      if (error?.code === 'dragonbound/save-conflict') {
        enabled = false;
        status = 'The cloud save changed on another device. Compare the saves before continuing.';
        busy = false;
        void inspect(uid, generation);
        return;
      }
      status = messageFor(error);
    } finally {
      busy = false;
      paint();
      if (completed && enabled && pending && navigator.onLine) queue(2200);
    }
  }
  async function inspect(uid, requestGeneration) {
    if (!uid || !store || !account || account.uid !== uid) return;
    enabled = false;
    conflict = null;
    status = 'Checking your saved progress…';
    paint();
    try {
      const snap = await Fire.getDoc(Fire.doc(store, 'players', uid));
      if (generation !== requestGeneration || account?.uid !== uid) return;
      if (!snap.exists()) {
        revision = null;
        enabled = true;
        status = 'First cloud backup starting…';
        pending = read();
        queue(0);
      } else {
        const data = snap.data();
        if (data.schema !== 1 || typeof data.payload !== 'string' || typeof data.rev !== 'string') {
          throw new Error('Unrecognised cloud save format. Export a backup and check the database before continuing.');
        }
        verify(data.payload);
        revision = data.rev;
        pending = null;
        if (data.payload === read()) {
          enabled = true;
          status = 'Cloud save is up to date.';
        } else {
          conflict = data.payload;
          status = 'Local and cloud progress differ. Choose the copy you want.';
        }
      }
    } catch (error) {
      if (generation === requestGeneration && account?.uid === uid) {
        enabled = false;
        status = messageFor(error);
      }
    }
    paint();
  }
  function useCloud() {
    if (!account || conflict === null) return;
    if (!confirm('Replace this device’s current Dragonbound progress with the cloud save? Export your current save first if you want to keep a copy.')) return;
    try {
      apply(conflict);
      conflict = null;
      pending = null;
      enabled = true;
      status = 'Cloud progress restored to this device.';
      paint();
    } catch (error) { status = 'Could not restore cloud save: ' + error.message; paint(); }
  }
  function useDevice() {
    if (!account || conflict === null) return;
    if (!confirm('Replace the cloud copy with this device’s current progress? This cannot be undone unless you exported a backup.')) return;
    conflict = null;
    enabled = true;
    pending = read();
    status = 'Uploading this device’s progress…';
    paint();
    queue(0);
  }
  function signIn() {
    if (!auth || !Auth) return;
    // Call inside the click handler so browsers do not block the Google popup.
    Auth.signInWithPopup(auth, new Auth.GoogleAuthProvider()).catch(error => {
      status = messageFor(error);
      paint();
    });
  }
  async function signOutUser({clearAfter=false} = {}) {
    if (!auth || !Auth || !account || signingOut) return false;
    if (clearAfter && !confirm('Finish playing on this shared device? Dragonbound will first verify your Google cloud save, then sign out and remove this device’s character, potions and linked English work. Your cloud character will be kept.')) return false;
    const uid=account.uid;
    if (clearAfter) {
      try { prepareClearDevice?.(); }
      catch (error) { status=error.message; paint(); return false; }
    }
    signingOut=true;
    status=clearAfter?'Checking your cloud backup before signing out…':'Signing out of Dragonbound…';
    paint();
    try {
      if (clearAfter) {
        if (!store || !Fire || !enabled || conflict !== null)
          throw Error('Cloud progress is not ready. Resolve any save conflict in Player Profile, or connect to the internet, before clearing this device.');
        clearTimeout(timer);
        if (activeUpload) await activeUpload;
        if (!enabled || !account || account.uid!==uid || conflict !== null)
          throw Error('Your cloud save could not be confirmed. No local data was removed.');
        // Include recent updates instead of relying on a delayed automatic sync.
        pending = read();
        await upload();
        if (!enabled || pending !== null || busy || !account || account.uid!==uid)
          throw Error('Cloud sync is incomplete. Your character remains on this device. Try again when online.');
        prepareClearDevice?.();
        const snapshot=await Fire.getDocFromServer(Fire.doc(store,'players',uid));
        if (!snapshot.exists() || snapshot.data().rev!==revision || snapshot.data().payload!==read())
          throw Error('Cloud progress does not match this device. Nothing was cleared; try syncing again.');
      }
      // Firebase sign-out must succeed before local data is removed.
      await Auth.signOut(auth);
      if (clearAfter) {
        clearDevice();
        status='Signed out. This device’s Dragonbound character was cleared; the Google cloud save is safe.';
      } else {
        status='Signed out of Dragonbound. Your character is still saved on this device.';
      }
      paint();
      return true;
    } catch (error) {
      status=error?.message || messageFor(error);
      paint();
      return false;
    } finally {
      signingOut=false;
      paint();
    }
  }
  async function connect() {
    if (loading || auth) return;
    loading = true;
    status = 'Connecting to Firebase…';
    paint();
    try {
      const [appModule, authModule, fireModule] = await Promise.all([
        import(CDN + 'firebase-app.js'),
        import(CDN + 'firebase-auth.js'),
        import(CDN + 'firebase-firestore.js')
      ]);
      Auth = authModule;
      Fire = fireModule;
      const app = appModule.initializeApp(CONFIG);
      store = Fire.getFirestore(app);
      auth = Auth.getAuth(app);
      Auth.onAuthStateChanged(auth, user => {
        ++generation;
        unsubscribe?.();
        account = user;
        if(user&&endpoint)unsubscribe=Fire.onSnapshot(Fire.doc(store,'learningPolicies',user.uid),snap=>{
          if(account===user&&snap.exists())document.dispatchEvent(new CustomEvent('learning-policy',{detail:snap.data().settings}))
        },()=>{status='Could not refresh parent settings.';paint()});
        enabled = false;
        pending = null;
        conflict = null;
        clearTimeout(timer);
        if (user) void inspect(user.uid, generation);
        else { status = 'Playing as guest. Progress is stored on this device.'; paint(); }
      }, error => { status = messageFor(error); paint(); });
    } catch (error) {
      status = messageFor(error);
    } finally { loading = false; paint(); }
  }
  addEventListener('online', () => {
    if (!auth) void connect();
    else if (account && enabled && pending) queue(0);
    else if (account && !enabled && conflict === null) void inspect(account.uid, generation);
  });
  void connect();
  return {
    setRule:(key,rule,pin)=>request(account,{action:'rule',key,rule,pin}),
    updatePin:(pin,next)=>request(account,{action:'pin',pin:pin||next,next}),
    override:pin=>request(account,{action:'override',pin}),
    review:(pin,topic,text)=>request(account,{action:'review',pin,topic,text}),
    mount(element, {mode = 'profile'} = {}) { ui = element; uiMode = mode; paint(); },
    async flush() {
      if(!account)return true;
      clearTimeout(timer);
      if(activeUpload)await activeUpload;
      if(!enabled||conflict!==null||busy)return false;
      if(pending)await upload();
      return enabled && !busy && !pending && conflict===null;
    },
    signOut(options) { return signOutUser(options); },
    changed(payload) { if (enabled && account) { pending = payload; queue(); } },
    status() { return {signedIn:!!account, enabled, conflict:conflict !== null, message:status}; }
  };
}
