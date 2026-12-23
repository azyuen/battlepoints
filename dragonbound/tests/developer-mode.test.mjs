import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash,webcrypto} from 'node:crypto';
import vm from 'node:vm';

const src=readFileSync(new URL('../app.mjs',import.meta.url),'utf8');
test('developer tools require the Settings unlock rather than a character name',async()=>{
 const fixture='test-only-passcode';
 const hash=createHash('sha256').update(fixture).digest('hex');
 const auth=src.slice(src.indexOf('let developerMode=false'),src.indexOf("import {reasoning}"))
  .replace(/developerPasscodeHash='[a-f0-9]{64}'/, "developerPasscodeHash='"+hash+"'");
 const ui=src.slice(src.indexOf('function developerPanel()'),src.indexOf('function download(name,obj)'));
 const input={value:'',focus(){}},alert={textContent:''},submit={disabled:false};
 const form={elements:{passcode:input},isConnected:true,querySelector(s){return s==='[type=submit]'?submit:alert}};
 const ctx=vm.createContext({crypto:webcrypto,TextEncoder,state:{name:'Ordinary hero'},endpoint:'',page:'profile',cloudBlocked:false,
  modal:{open:false,close(){this.open=false}},popup(){ctx.modal.open=true;form.isConnected=true},$:()=>form,render(){},notify(){},button:(x,a)=>'<button data-act="'+a+'">'+x+'</button>'});
 vm.runInContext(auth+ui+';this.active=()=>canPractice();this.panel=developerPanel;this.toggle=toggleDeveloperMode;this.setBackup=v=>unlockBackup=v;',ctx);
 assert.match(ctx.panel(),/Unlock Developer Mode/);
 assert.doesNotMatch(ctx.panel(),/Dev BP Encounter|dev-unlock/);
 ctx.toggle();input.value='incorrect';await form.onsubmit({preventDefault(){}});
 assert.equal(ctx.active(),false);assert.match(alert.textContent,/Incorrect/);assert.equal(input.value,'');
 input.value=fixture;await form.onsubmit({preventDefault(){}});
 assert.equal(ctx.active(),true);assert.match(ctx.panel(),/Dev BP Encounter/);assert.equal(ctx.modal.open,false);
 const backup={name:'Ordinary hero',xp:1};ctx.setBackup(backup);ctx.state={name:'Ordinary hero',xp:1000};
 ctx.toggle();assert.equal(ctx.state,backup);assert.equal(ctx.active(),false);
 ctx.state={name:'Arkon_Den'};assert.equal(ctx.active(),false);
 // Parent-managed and remote-managed profiles use the same passcode gate.
 ctx.state.schoolCombatPin={salt:'test'};ctx.endpoint='https://parent.example';
 assert.match(ctx.panel(),/Unlock Developer Mode/);
 assert.doesNotMatch(ctx.panel(),/disabled|Dev BP Encounter/);
 ctx.toggle();input.value='incorrect';await form.onsubmit({preventDefault(){}});
 assert.equal(ctx.active(),false);
 input.value=fixture;await form.onsubmit({preventDefault(){}});
 assert.equal(ctx.active(),true);assert.match(ctx.panel(),/Dev BP Encounter/);
 assert.equal(ctx.state.schoolCombatPin.salt,'test');
 ctx.toggle();assert.equal(ctx.active(),false);assert.equal(ctx.state.schoolCombatPin.salt,'test');
 assert.match(src,/developerPasscodeHash='[a-f0-9]{64}'/);
 assert.doesNotMatch(src,/state\.name==='Arkon_Den'/);
 assert.ok(src.indexOf("app.insertAdjacentHTML('beforeend',developerPanel())")>src.indexOf('window.mountGameStorage?.'));
 assert.match(src,/dev-unlock'&&page==='profile'&&canPractice\(\)/);
 assert.match(src,/state=candidate;developerMode=false/);
});
