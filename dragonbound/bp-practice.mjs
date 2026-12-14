// BP titles and artwork differ from the educational dungeons in the same realms.
export const practiceRealms={
 Stormreach:[['Skywalk','stormreach-skywalk'],['Astral Observatory','stormreach-observatory'],['Sky Tower','stormreach-tower'],['Sky Docks','stormreach-sky-docks']],
 Frostveil:[['Snowfall Village','snowfall-panorama'],['Glacier Caverns','glacier-bp-platforms'],['Frozen Clocktower','tower-bp-platforms'],['Winter Citadel','citadel-panorama']],
 Elderwood:[['The Forgotten Temple','elderwood-forgotten-temple'],['Worldroot Sanctuary','elderwood-worldroot-sanctuary'],['The Emerald Labyrinth','elderwood-emerald-labyrinth'],['Throne of the Elder Guardian','elderwood-elder-guardian']],
 Crystaldeep:[['Shimmerstone Mines','crystaldeep-shimmerstone-mines'],['Amethyst Vault','crystaldeep-amethyst-vault'],['Sunken Reservoir','crystaldeep-sunken-reservoir'],['Obsidian Abyss','crystaldeep-obsidian-abyss']],
 Dunewatch:[['Oasis of Fortune','dunewatch-oasis'],['Temple of Chance','dunewatch-temple'],['Sunspire Observatory','dunewatch-observatory'],['Sanctum of the Sands','dunewatch-sanctum']],
 Emberfall:[['Ashen Village','emberfall-ashen-village'],['Molten Foundry','emberfall-molten-foundry'],['Inferno Crucible','emberfall-inferno-crucible'],['Heart of the Volcano','emberfall-heart-of-the-volcano']],
 Voidlands:[['Starlight Market','voidlands-bg-1'],['The Astral Library','voidlands-bg-2'],['Rift Crossing','voidlands-bg-3'],['The Grand Nexus','voidlands-bg-4']]
};

const previewParty = {growth:3, element:0, gender:0, costume:0, staff:0, book:0, level:10};

// Only the active developer screen supplies this bridge. It has no handle to
// the wallet, encounter tickets, saved battles, activity log or reward system.
export function createPracticeBridge(choice, equipped, active, leave) {
  const {realm, stage, quest, party} = choice;
  if (!Object.hasOwn(practiceRealms, realm) ||
      (stage !== null && (!Number.isInteger(stage) || !practiceRealms[realm][stage])) ||
      (quest && (realm !== 'Frostveil' || stage !== null))) return null;
  const loadout = {...(party === 'equipped' ? equipped : previewParty)};
  let playing = false;
  return {
    info() {
      return active() ? {practice:true, freeEntry:true, entryFee:0, bp:0, singleRoom:stage,
        quest, loadout:{...loadout}} : null;
    },
    enter() {
      if (!active() || playing) return null;
      playing = true;
      return 0;
    },
    finish() {
      if (!active() || !playing) return null;
      playing = false;
      return {bp:0, recovered:0, item:null};
    },
    returnToAtlas() {
      if (active() && !playing) leave();
    }
  };
}

export function showPracticeMenu(root, choice, launch) {
  root.innerHTML = `
    <section class="bp-practice">
      <div class="bp-banner">
        <div class="eyebrow">Developer mode</div>
        <h1>Dev BP Encounter</h1>
        <p>Test a realm encounter, jump to a stage, or run Frostveil's 13-map quest. No BP costs or rewards; your main save stays untouched.</p>
      </div>
      <div class="bp-realms" role="group" aria-label="Practice realm">
        ${Object.keys(practiceRealms).map(name =>
          `<button data-practice-realm="${name}">${name}</button>`).join('')}
      </div>
      <div class="bp-stages" role="group" aria-label="Practice stage"></div>
      <div class="bp-options">
        <label>Party
          <select id="practice-party">
            <option value="preview">Level 10 wizard · Stage 3 dragon</option>
            <option value="equipped">My equipped party</option>
          </select>
        </label>
        <div>
          <button data-practice-quest>BP Quest Mode · 13 maps</button>
          <button data-practice-run class="primary">Play all four stages →</button>
        </div>
      </div>
      <div class="bp-guide">
        <span><b>← →</b> Move</span><span><b>↑</b> Jump</span><span><b>↓</b> Drop</span>
        <span><b>A</b> Cast / interact</span><span><b>S</b> Melee</span><span><b>D</b> Summon</span>
        <span>On touch, swipe down on the scene to drop.</span>
      </div>
    </section>`;
  const buttons = root.querySelectorAll('[data-practice-realm]');
  const deck = root.querySelector('.bp-stages');
  const quest = root.querySelector('[data-practice-quest]');
  const party = root.querySelector('#practice-party');
  party.value = choice.party;
  let realm = choice.realm;
  const start = (stage, quest=false) => launch({realm, stage, quest, party:party.value});
  function select(name) {
    realm = name;
    for (const button of buttons)
      button.setAttribute('aria-pressed', String(button.dataset.practiceRealm === name));
    quest.hidden = name !== 'Frostveil';
    deck.setAttribute('aria-label', name + ' stages');
    deck.innerHTML = practiceRealms[name].map(([title,file],i) => `
      <button class="bp-stage" data-practice-stage="${i}">
        <span class="bp-cover"><img alt="" src="./assets/${file}.webp"></span>
        <span class="eyebrow">Stage 0${i+1}</span>
        <strong>${title}</strong>
      </button>`).join('');
    deck.querySelectorAll('[data-practice-stage]').forEach((button,i) => {
      button.onclick = () => start(i);
    });
  }
  for (const button of buttons) button.onclick = () => select(button.dataset.practiceRealm);
  root.querySelector('[data-practice-run]').onclick = () => start(null);
  quest.onclick = () => start(null,true);
  select(realm);
}
