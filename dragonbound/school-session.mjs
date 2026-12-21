import {KEY,LEGACY_KEY} from './state.mjs';
import {PARENT_CONTROLS_KEY} from './parent-controls.mjs';

// Clear player-specific browser progress after Firebase confirms a cloud backup.
// Artwork and offline download caches are deliberately retained.
export const SHARED_DEVICE_KEYS=Object.freeze([
 KEY,LEGACY_KEY,PARENT_CONTROLS_KEY,'dragonbound.bpPotions','dragonbound.stormreach.demo.v1'
]);

export function clearLocalSession(storage,expectedSave){
 if(storage.getItem(KEY)!==expectedSave)
  throw Error('This game changed in another browser tab. Reload and try again.');
 for(const key of SHARED_DEVICE_KEYS)storage.removeItem(key);
}
