// An installation only becomes available offline after the complete game is cached.
const prefix='dragonbound-v2-'+self.registration.scope+'-';
const cacheName=prefix+'__BUILD_VERSION__';
const assets=[
  "./",
  "./index.html",
  "./dragonbound/",
  "./manifest.webmanifest",
  "./dragonbound/adaptive.mjs",
  "./dragonbound/app.mjs",
  "./dragonbound/lore.mjs",
  "./dragonbound/fracture.mjs",
  "./dragonbound/apple-touch-icon.png",
  "./dragonbound/art.mjs",
  "./dragonbound/bosses.mjs",
  "./dragonbound/camp.mjs",
  "./dragonbound/catalogue.mjs",
  "./dragonbound/choreography.mjs",
  "./dragonbound/cinema.mjs",
  "./dragonbound/chronosia-art.mjs",
  "./dragonbound/hall-backdrops.mjs",
  "./dragonbound/machinery-art.mjs",
  "./dragonbound/vendor/phaser.min.js",
  "./dragonbound/clock.mjs",
  "./dragonbound/combat-art.mjs",
  "./dragonbound/combat-view.mjs",
  "./dragonbound/combat.mjs",
  "./dragonbound/companion.mjs",
  "./dragonbound/content.mjs",
  "./dragonbound/crest.svg",
  "./dragonbound/dragonbound-icon.png",
  "./dragonbound/dungeons.mjs",
  "./dragonbound/effects.mjs",
  "./dragonbound/dragon-cuts.mjs",
  "./dragonbound/encounters.mjs",
  "./dragonbound/fractions.mjs",
  "./dragonbound/frost-art.mjs",
  "./dragonbound/frostveil-v3.mjs",
  "./dragonbound/frost-encounters.mjs",
  "./dragonbound/elderwood-art.mjs",
  "./dragonbound/elderwood-bp.mjs",
  "./dragonbound/crystaldeep.mjs",
  "./dragonbound/crystaldeep-scenes.mjs",
  "./dragonbound/voidlands.mjs",
  "./dragonbound/voidlands-scenes.mjs",
  "./dragonbound/emberfall.mjs",
  "./dragonbound/emberfall-scenes.mjs",
  "./dragonbound/dunewatch.mjs",
  "./dragonbound/dunewatch-scenes.mjs",
  "./dragonbound/voidlands-bp.mjs",
  "./dragonbound/voidlands-art.mjs",
  "./dragonbound/emberfall-bp.mjs",
  "./dragonbound/emberfall-art.mjs",
  "./dragonbound/dunewatch-bp.mjs",
  "./dragonbound/dunewatch-art.mjs",
  "./dragonbound/platform-route.mjs",
  "./dragonbound/crystaldeep-bp.mjs",
  "./dragonbound/crystaldeep-art.mjs",
  "./dragonbound/elderwood.mjs",
  "./dragonbound/assets/elderwood-boss.webp",
  "./dragonbound/assets/elderwood-elder-guardian.webp",
  "./dragonbound/assets/elderwood-emerald-labyrinth.webp",
  "./dragonbound/assets/elderwood-enemies.webp",
  "./dragonbound/assets/elderwood-forgotten-temple.webp",
  "./dragonbound/assets/elderwood-mechanisms.webp",
  "./dragonbound/assets/elderwood-portals.webp",
  "./dragonbound/assets/elderwood-worldroot-sanctuary.webp",
  "./dragonbound/windhaven.mjs",
  "./dragonbound/stormreach-art.mjs",
  "./dragonbound/frost-mechanisms.mjs",
  "./dragonbound/encounter-art.mjs",
  "./dragonbound-3-preview/panorama.mjs",
  "./dragonbound/assets/stormreach-observatory.webp",
  "./dragonbound/assets/stormreach-tower.webp",
  "./dragonbound/assets/stormreach-sky-docks.webp",
  "./dragonbound/frozen-clock-enemies.png",
  "./dragonbound/tower-enemies.mjs",
  "./dragonbound/tide-art.mjs",
  "./dragonbound/foundry-art.mjs",
  "./dragonbound/assets/foundry-enemies.webp",
  "./dragonbound/assets/foundry-machinery.webp",
  "./dragonbound/guardian-art.mjs",
  "./dragonbound/index.html",
  "./dragonbound/instruments.mjs",
  "./dragonbound/loot.mjs",
  "./dragonbound/mastery.mjs",
  "./dragonbound/math.mjs",
  "./dragonbound/observatory.mjs",
  "./dragonbound/pixel.mjs",
  "./dragonbound/practice.mjs",
  "./dragonbound/reasoning.mjs",
  "./dragonbound/rpg.mjs",
  "./dragonbound/scenery.mjs",
  "./dragonbound/solution-art.mjs",
  "./dragonbound/spells.mjs",
  "./dragonbound/state.mjs",
  "./dragonbound/style.css",
  "./dragonbound/version.json",
  "./phaser-demo/abyss-atlas.png",
  "./phaser-demo/astral-atlas.png",
  "./phaser-demo/axiom-atlas.png",
  "./phaser-demo/ember-atlas.png",
  "./phaser-demo/fae-atlas.png",
  "./phaser-demo/frost-atlas.png",
  "./phaser-demo/hydra-atlas.png",
  "./phaser-demo/runebook-active-atlas.png",
  "./phaser-demo/runebook-atlas.png",
  "./phaser-demo/solara-atlas.png",
  "./phaser-demo/staff-atlas.png",
  "./phaser-demo/terra-atlas.png",
  "./phaser-demo/umbra-atlas.png",
  "./phaser-demo/volt-atlas.png",
  "./phaser-demo/wizard-atlas.png"
];
const optionalArt=['./dragonbound/assets/voidlands-bg-1.webp','./dragonbound/assets/voidlands-bg-2.webp','./dragonbound/assets/voidlands-bg-3.webp','./dragonbound/assets/voidlands-bg-4.webp','./dragonbound/assets/voidlands-boss.webp','./dragonbound/assets/voidlands-enemies.webp','./dragonbound/assets/voidlands-machinery.webp',...['./dragonbound/assets/emberfall-machinery.webp', './dragonbound/assets/emberfall-inferno-crucible.webp', './dragonbound/assets/emberfall-boss.webp', './dragonbound/assets/emberfall-portal.webp', './dragonbound/assets/emberfall-ashen-village.webp', './dragonbound/assets/emberfall-heart-of-the-volcano.webp', './dragonbound/assets/emberfall-traversal.webp', './dragonbound/assets/emberfall-molten-foundry.webp', './dragonbound/assets/emberfall-enemies.webp'],...['./dragonbound/assets/dunewatch-oasis.webp', './dragonbound/assets/dunewatch-observatory.webp', './dragonbound/assets/dunewatch-temple.webp', './dragonbound/assets/dunewatch-sanctum.webp', './dragonbound/assets/dunewatch-platforms.webp', './dragonbound/assets/dunewatch-mechanisms.webp', './dragonbound/assets/dunewatch-portal.webp', './dragonbound/assets/dunewatch-enemies.webp', './dragonbound/assets/dunewatch-boss.webp'],...['./dragonbound/assets/crystaldeep-amethyst-vault.webp', './dragonbound/assets/crystaldeep-boss.webp', './dragonbound/assets/crystaldeep-enemies.webp', './dragonbound/assets/crystaldeep-machinery.webp', './dragonbound/assets/crystaldeep-obsidian-abyss.webp', './dragonbound/assets/crystaldeep-platforms.webp', './dragonbound/assets/crystaldeep-portal.webp', './dragonbound/assets/crystaldeep-shimmerstone-mines.webp', './dragonbound/assets/crystaldeep-sunken-reservoir.webp'],'./dragonbound/assets/chronosia-united.webp','./dragonbound/assets/chronosia-fracture-01.webp','./dragonbound/assets/chronosia-fracture-02.webp',...['skywalk','observatory','tower','sky-docks','mechanisms','enemies','boss'].map(k=>'./dragonbound/assets/stormreach-'+k+'.webp'),...['snowfall','glacier','tower','citadel'].map(id=>'./dragonbound/assets/'+id+'-panorama.webp'),'./dragonbound/assets/frostveil-mechanisms.webp',...['staff-walking-atlas','runebook-atlas','runebook-active-atlas',...[1,2,3,4].map(i=>'wizard-walk-atlas-'+i)].map(id=>'./phaser-demo/'+id+'.webp'),'./dragonbound/assets/character-background.webp','./dragonbound/assets/realm-atlas.webp','./dragonbound/assets/foundry-enemies.webp','./dragonbound/assets/foundry-machinery.webp','./dragonbound/assets/reward-atlas.webp','./dragonbound/assets/tower-machinery.webp','./dragonbound/assets/tide-machinery.webp','./dragonbound/tide-observatory-enemies.png',...['tower','tide','foundry'].flatMap(k=>[1,2,3].map(n=>'./dragonbound/assets/'+k+'-hall-'+n+'.webp'))];
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(assets.map(url=>new Request(url,{cache:'reload'})))).then(async()=>{const cache=await caches.open(cacheName);await Promise.allSettled(optionalArt.map(path=>cache.add(new Request(path,{cache:'reload'}))));return self.skipWaiting()}));
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key);
  await self.clients.claim();
 })());
});
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==location.origin||!url.href.startsWith(self.registration.scope))return;
 const path='./'+url.pathname.slice(new URL(self.registration.scope).pathname.length);
 if(!assets.includes(path)&&!optionalArt.includes(path))return;
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName);
  if(req.mode==='navigate'||path.endsWith('/version.json')){try{const fresh=await fetch(req,{cache:'no-store'});if(fresh.ok)return fresh;}catch{}}
  if(url.searchParams.has('v') && !cacheName.endsWith(url.searchParams.get('v'))){return fetch(req,{cache:'no-store'});}
  const cached=await cache.match(req,{ignoreSearch:true});if(cached)return cached;
  const response=await fetch(req);if(response.ok&&optionalArt.includes(path))await cache.put(req,response.clone());return response;
 })());
});

self.addEventListener('message',event=>{if(event.data==='activate-update')event.waitUntil(self.skipWaiting())});
