import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {createPracticeBridge, practiceRealms, showPracticeMenu} from '../bp-practice.mjs';
import {realms} from '../content.mjs';
import {ElderStage} from '../elderwood-bp.mjs';
import {CrystalStage} from '../crystaldeep-bp.mjs';
import {DuneStage} from '../dunewatch-bp.mjs';
import {EmberStage} from '../emberfall-bp.mjs';
import {VoidStage} from '../voidlands-bp.mjs';

const selection={realm:'Frostveil', stage:1, quest:false, party:'preview'};
test('all seven developer menus point to four real stage covers with matching BP names',()=>{
  assert.deepEqual(Object.keys(practiceRealms).sort(),realms.map(([name])=>name).sort());
  const classes={Elderwood:ElderStage, Crystaldeep:CrystalStage, Dunewatch:DuneStage,
    Emberfall:EmberStage, Voidlands:VoidStage};
  for (const [realm, rooms] of Object.entries(practiceRealms)) {
    assert.equal(rooms.length,4);
    for (const [stage,[title,file]] of rooms.entries()){
      assert.ok(existsSync(new URL('../assets/'+file+'.webp',import.meta.url)),title);
      if (classes[realm]) assert.equal(new classes[realm](stage).title,title);
      const session=createPracticeBridge({...selection,realm,stage},{},()=>true,()=>{});
      assert.equal(session.info().singleRoom,stage);
    }
  }
});

test('a practice session requires active developer access even after it has started',()=>{
  let active=false, visits=0;
  const bridge=createPracticeBridge(selection,{},()=>active,()=>visits++);
  assert.equal(bridge.info(),null);
  assert.equal(bridge.enter(),null);
  bridge.returnToAtlas();
  assert.equal(visits,0);
  active=true;
  assert.equal(bridge.enter(),0);
  active=false;
  assert.equal(bridge.finish(true),null);
  bridge.returnToAtlas();
  assert.equal(visits,0);
});

test('practice copies equipment and cannot spend BP, pay out or settle twice',()=>{
  const equipped={growth:1,costume:2,level:7};
  for(const win of [true,false]){
    let visits=0;
    const session=createPracticeBridge({...selection,party:'equipped'},equipped,()=>true,()=>visits++);
    const info=session.info();
    assert.ok(info.practice&&info.freeEntry);
    assert.equal(info.entryFee,0);
    assert.deepEqual(info.loadout,equipped);
    info.loadout.level=50;
    assert.equal(equipped.level,7);
    assert.equal(session.info().loadout.level,7);
    assert.equal(session.enter(),0);
    assert.equal(session.enter(),null);
    session.returnToAtlas();
    assert.equal(visits,0);
    assert.deepEqual(session.finish(win,3,!win),{bp:0,item:null,recovered:0});
    assert.equal(session.finish(true),null);
    session.returnToAtlas();
    assert.equal(visits,1);
  }
});

test('realm runs and Frostveil Quest are separate from single-stage practice',()=>{
  const open=options=>createPracticeBridge({...selection,...options},{},()=>true,()=>{});
  for(const quest of [false,true]){
    const info=open({stage:null,quest}).info();
    assert.equal(info.quest,quest);
    assert.equal(info.singleRoom,null);
    assert.equal(info.loadout.level,10);
  }
  for(const options of [{quest:true},{stage:4},{stage:-1},{stage:1.5},{realm:'unknown'},
    {realm:'Stormreach',stage:null,quest:true}]) assert.equal(open(options),null);
});

test('Frostveil 13-map quest appears in Dev BP Encounter but not normal Frostveil',()=>{
  const buttons=Object.keys(practiceRealms).map(name=>({dataset:{practiceRealm:name},setAttribute(){},onclick:null}));
  const quest={hidden:false,onclick:null},run={onclick:null},party={value:'preview'};
  const deck={innerHTML:'',setAttribute(){},querySelectorAll(){return [];}};
  const root={
    innerHTML:'',
    querySelectorAll(selector){assert.equal(selector,'[data-practice-realm]');return buttons;},
    querySelector(selector){
      return {'[data-practice-quest]':quest,'[data-practice-run]':run,
        '#practice-party':party,'.bp-stages':deck}[selector]||null;
    }
  };
  const launches=[];
  showPracticeMenu(root,{realm:'Stormreach',stage:null,quest:false,party:'preview'},
    selection=>launches.push(selection));
  assert.match(root.innerHTML,/<h1>Dev BP Encounter<\/h1>/);
  assert.match(root.innerHTML,/data-practice-quest>BP Quest Mode · 13 maps/);
  assert.equal(quest.hidden,true);
  buttons.find(b=>b.dataset.practiceRealm==='Frostveil').onclick();
  assert.equal(quest.hidden,false);
  quest.onclick();
  assert.deepEqual(launches,[{realm:'Frostveil',stage:null,quest:true,party:'preview'}]);

  const app=readFileSync(new URL('../app.mjs',import.meta.url),'utf8');
  assert.doesNotMatch(app,/id="quest-enter"|offerTrial\('quest-bp'\)/);
  assert.match(app,/if\(to==='quest-bp'/);
});
