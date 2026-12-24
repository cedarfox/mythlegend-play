/* Copyright (c) 2026 Mark Fox / Foxware. Original game (c) 1989, 1990.
 * Local storage adapter; no network calls. See LICENSE.txt. */
'use strict';
const STORE='foxware.mythlegend.12.world',WRITE=STORE+'.write',CHAR=STORE+'.character.';
const $=id=>document.getElementById(id),el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
let world,active=null,releaseCharacter=null,busy=false,ready=false,channel=null,colorPage=0,colorCharacter=null,colorHighlight=0,colorFocus=false,activeEpoch=null;
const pretty=s=>String(s).replaceAll('_',' ');
function error(e){$('error').textContent=e?.message||String(e);}
function clearError(){$('error').textContent='';}
function load(){const text=localStorage.getItem(STORE);return new MythWorld(text?JSON.parse(text):null,Math.random,{manageSetup:true});}
async function onlineIds(epoch=world?.s.sessionEpoch){const prefix=CHAR+epoch+'.',locks=await navigator.locks.query();return new Set(locks.held.filter(l=>l.name.startsWith(prefix)).map(l=>l.name.slice(prefix.length)));}
async function transaction(fn){
  if(!ready)return;busy=true;clearError();
  try{await navigator.locks.request(WRITE,async()=>{
    const current=load();if(activeEpoch&&activeEpoch!==current.s.sessionEpoch)throw Error('The world was replaced or accounts were reset. Log in again.');current.online=await onlineIds(current.s.sessionEpoch);await fn(current);
    // Validate before one atomic storage write; failures leave the previous world intact.
    MythWorld.validate(current.s);current.s.revision++;localStorage.setItem(STORE,JSON.stringify(current.s));world=current;
  });channel?.postMessage('refresh');if(active&&(activeEpoch!==world.s.sessionEpoch||!world.s.players.some(a=>a.id===active)))await logout(false);else render();}
  catch(e){error(e);await refresh();}finally{busy=false;}
}
async function refresh(){try{world=load();world.online=await onlineIds();if(active&&(activeEpoch!==world.s.sessionEpoch||!world.s.players.some(a=>a.id===active)))await logout(false);render();}catch(e){error(e);}}
async function claim(id,epoch){
  return new Promise(resolve=>{navigator.locks.request(CHAR+epoch+'.'+id,{ifAvailable:true},async lock=>{
    if(!lock){resolve(false);return;}await new Promise(release=>{releaseCharacter=release;resolve(true);});
  }).catch(e=>{error(e);resolve(false);});});
}
async function digest(password,salt){
  const bytes=new Uint8Array(salt.match(/../g).map(v=>parseInt(v,16))),enc=new TextEncoder();
  const key=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits']);
  const out=await crypto.subtle.deriveBits({name:'PBKDF2',salt:bytes,iterations:120000,hash:'SHA-256'},key,256);
  return [...new Uint8Array(out)].map(v=>v.toString(16).padStart(2,'0')).join('');
}
async function signIn(register){
  if(!ready||busy)return;if(!world.s.setup?.complete){error('Set up this world before signing in.');return;}clearError();const login=$('loginName').value.trim().toLowerCase(),password=$('password').value;
  if(!/^[a-z0-9_-]{1,24}$/.test(login)||password.length<4){error('Use a simple login and a game-only password of at least four characters.');return;}
  try{
    if(register){const salt=[...crypto.getRandomValues(new Uint8Array(16))].map(v=>v.toString(16).padStart(2,'0')).join(''),hash=await digest(password,salt);await transaction(w=>w.register(login,salt,hash));}
    await refresh();const a=world.s.players.find(v=>v.login===login);if(!a||await digest(password,a.salt)!==a.hash)throw Error('Login or password does not match.');
    if(!await claim(a.id,world.s.sessionEpoch))throw Error('That player is already controlled by another tab or window.');
    active=a.id;activeEpoch=world.s.sessionEpoch;$('password').value='';
    await transaction(w=>w.resumeSession(active));
    channel?.postMessage('presence');render();
  }catch(e){error(e);}
}
async function logout(save=true){
  if(save&&active&&ready)await transaction(w=>{const a=w.account(active);if(a.game)delete a.game.logout;});
  active=null;activeEpoch=null;if(releaseCharacter){releaseCharacter();releaseCharacter=null;}channel?.postMessage('presence');$('panel').close();render();
}
function button(text,fn,danger=false){const b=el('button',text);b.type='button';if(danger)b.className='danger-action';b.addEventListener('click',fn);return b;}
function keyChoice(text,disabled=false){const n=el('span',text,'command-choice');if(disabled)n.setAttribute('aria-disabled','true');return n;}
function panel(title){$('panel').dataset.mode='';$('panelTitle').textContent=title;$('panelBody').replaceChildren();$('panel').showModal();return $('panelBody');}
function showText(title,text){panel(title).append(el('pre',text));}
function showEditions(){
  const body=panel('Choose a MythLegend edition');
  body.append(button('Back to game',()=>$('panel').close()),el('h3','MythLegend 1.2 — current edition'),el('p','Continue your current character and session.'));
  body.append(button('Continue MythLegend 1.2',()=>$('panel').close()),el('h3','MythLegend Classic 0.95'),el('p','A browser adaptation built to follow the recovered November 1989 v0.95. Opens separately; each edition has its own saves.'));
  const link=el('a','Play Classic 0.95');link.href='https://cedarfox.github.io/mythlegend-play/classic/';link.target='_blank';link.rel='noopener';body.append(link);
  const reconstructed=el('a','Play Reconstructed 0.1118');reconstructed.href='https://cedarfox.github.io/mythlegend-play/reconstructed/';reconstructed.target='_blank';reconstructed.rel='noopener';body.append(el('p'),reconstructed);
  const chooser=el('a','Return to edition selector');chooser.href='https://cedarfox.github.io/mythlegend-play/';body.append(el('p'),chooser);
}
async function backupWorld(){await refresh();download('MythLegend-1.2-1.2000-world.json',world.snapshot());}
function actions(parent,items){for(const [text,fn,danger=false] of items)parent.append(button(text,fn,danger));}
function activeGame(){return active&&world.account(active).game?.p?world.game(active):null;}
async function act(value){
  if(!active)return;const id=active;
  await transaction(w=>{const a=w.account(id);if(!a.game?.p)return;w.input(id,value);});
  if(active&&world.account(active).game?.logout)await logout(false);
}
function creationView(game){
  return game.view();
}
async function creationAct(raw){
  if(!active)return;const id=active,key=String(raw).trim().toUpperCase();
  await transaction(w=>{const game=w.game(id);
    if(['title','ended'].includes(game.s.mode)&&key==='N')w.beginCreation(id,'Original');
    else w.input(id,raw);
  });
  if(active&&world.account(active).game?.logout)await logout(false);
}
function render(){
  requestAnimationFrame(fitTerminal);
  if(!world)return;const a=active?world.account(active):null,game=active?world.game(active):null,p=game?.s.p;
  const pendingSetup=Boolean(world.s.setup&&!world.s.setup.complete);$('worldSetup').hidden=!pendingSetup;
  if(pendingSetup){for(const id of ['welcome','creation','play','logout'])$(id).hidden=true;$('saveStatus').textContent='World setup required — no players registered';$('characterTitle').textContent='Create a new world';return;}
  $('worldGreeting').textContent='Enter '+(world.s.setup?.name||'The Foxes Den BBS');
  const generating=Boolean(game&&(!p||['title','name','race','class','roll','ended'].includes(game.s.mode)));
  $('welcome').hidden=Boolean(active);$('creation').hidden=!generating;$('play').hidden=!p||generating;$('logout').hidden=!active;
  const features=world.s.config.features;$('welcomeIntro').textContent=MythData.intro;
  const unread=a?.mail.filter(m=>!m.read)||[];$('mail').textContent=unread.length?'Messages ('+unread.length+' unread)':'Nearby / Messages';
  const characterLabel=p&&p.HP>0&&!game.s.won&&!game.s.awaitDifficulty?p.Name:'';
  $('characterTitle').textContent=characterLabel?characterLabel+' · '+(world.s.setup?.name||'The Foxes Den BBS'):(world.s.setup?.name||'The Foxes Den BBS')+' · Local multiplayer';
  $('characterTitle').title=$('characterTitle').textContent;
  document.title=(unread.length?'['+unread.length+' new] ':'')+(characterLabel?characterLabel+' — ':'')+'MythLegend 1.2 1.2000';
  $('saveStatus').textContent=ready?(p?'Checkpoint on this device · '+p.moves+' moves left':'Local multiplayer · '+(active?a.login:'Offline ready')+' · '+world.livingCount()+'/'+MythWorld.maxLiving+' living'):'Storage unavailable';
  if(game){$('gameWindow').dataset.display=game.s.mono?'ascii':'ansi';document.body.dataset.display=game.s.mono?'ascii':'ansi';}
  if(generating){
    const view=creationView(game),stage=game.s.mode;
    $('creationScreen').textContent=view.text;$('creationMessages').textContent=game.s.awaitDifficulty?'':(game.s.resultDisplay||game.s.log.slice(-6)).join('\n');$('creationPrompt').textContent=view.prompt;
    if(stage==='ended'){
      $('creationScreen').replaceChildren();
      for(const line of view.text.split('\n')){
        const key=view.keys.find(k=>line.startsWith(k+')'));
        if(key){const b=button(line,()=>creationAct(key));b.className='ended-choice';$('creationScreen').append(b);}
        else $('creationScreen').append(document.createTextNode(line+'\n'));
      }
    }
    $('creationKeys').hidden=stage==='ended';
    $('creationRating').hidden=stage!=='roll';$('creationRating').replaceChildren();
    if(stage==='roll'){
      const rating=MythRating.rate(p.startingStats);
      $('creationRating').append(document.createTextNode('Character Challenge Rating: '),ratingLabel(p.startingStats));
      if(rating)$('creationRating').append(document.createTextNode(' · Attribute total: '+rating.total));
    }
    $('creationAppearance').hidden=stage!=='roll';$('creationColors').replaceChildren();$('creationColorPages').replaceChildren();
    if(stage==='roll'){
      const colors=MythConfig.playerColors,pageSize=32,taken=world.reservedColors(active);
      if(colorCharacter!==p.characterId){colorCharacter=p.characterId;colorHighlight=Math.max(0,colors.findIndex(c=>c.color===p.mapColor));colorPage=Math.floor(colorHighlight/pageSize);colorFocus=false;}
      if(colorFocus&&taken.has(colors[colorHighlight]?.color)){colorHighlight=MythColorPicker.move(colorHighlight,'ArrowRight',colors.length,new Set(colors.flatMap((c,i)=>taken.has(c.color)?[i]:[])));colorPage=Math.floor(colorHighlight/pageSize);}
      const pages=Math.ceil(colors.length/pageSize);colorPage=Math.min(colorPage,pages-1);
      for(let index=colorPage*pageSize;index<Math.min(colors.length,(colorPage+1)*pageSize);index++){
        const choice=colors[index],owner=taken.get(choice.color),b=button(String(index+1).padStart(3,'0')+' @ '+choice.name,()=>{const id=active;colorHighlight=index;colorFocus=false;transaction(w=>w.setCharacterColor(id,choice.color));});
        b.id='color-choice-'+index;b.tabIndex=index===colorHighlight?0:-1;b.classList.toggle('color-highlight',colorFocus&&index===colorHighlight);b.addEventListener('focus',()=>{colorFocus=true;colorHighlight=index;});b.style.color=choice.color;b.disabled=Boolean(owner);b.title=owner?'Reserved by '+owner:choice.name;
        b.setAttribute('aria-label',choice.name+(owner?' — reserved by '+owner:''));b.setAttribute('aria-pressed',String(p.mapColor===choice.color));$('creationColors').append(b);
      }
      const changePage=key=>{colorHighlight=MythColorPicker.move(colorHighlight,key,colors.length,new Set(colors.flatMap((c,i)=>taken.has(c.color)?[i]:[])));colorPage=Math.floor(colorHighlight/pageSize);colorFocus=true;render();};
      const previous=button('Previous colors',()=>changePage('PageUp')),next=button('More colors',()=>changePage('PageDown'));previous.disabled=colorPage===0;next.disabled=colorPage===pages-1;
      $('creationColorPages').append(previous,el('span','Page '+(colorPage+1)+' / '+pages+' · '+(colors.length-taken.size)+' colors available · '+world.livingCount()+'/'+MythWorld.maxLiving+' living'),next);
    }
    if($('creationScreen').dataset.stage!==stage){$('creationCommand').value='';$('creationScreen').dataset.stage=stage;}
    $('creationKeys').replaceChildren();for(const key of view.keys){
      const b=button(key==='Enter'?'Return ↵':key,()=>creationAct(key==='Enter'?'':key));
      if(stage==='roll'&&key==='Y'){
        const full=world.livingCount()>=MythWorld.maxLiving,taken=world.reservedColors(active).has(p.mapColor);b.disabled=full||taken;
        b.title=full?'The world already has 100 living characters.':taken?'Choose a color that is not reserved.':'Accept this character';
      }
      $('creationKeys').append(b);
    }
    $('creationCommand').placeholder=view.textInput?'Type here, then press Enter':'Press a command key';
    if(!$('panel').open){if(colorFocus)requestAnimationFrame(()=>{if(colorFocus)$('color-choice-'+colorHighlight)?.focus({preventScroll:true});});else $('creationCommand').focus({preventScroll:true});}return;
  }
  if(!p)return;
  const pending=a.mail[0];$('mailNotice').hidden=!pending||game.s.mode!=='main';$('mailNoticeText').textContent=pending?'YOU HAVE MAIL WAITING FROM '+pending.from+'\n'+pending.text:'';
  $('gameWindow').dataset.display=game.s.mono?'ascii':'ansi';document.body.dataset.display=game.s.mono?'ascii':'ansi';$('ascii').setAttribute('aria-pressed',String(game.s.mono));$('ansi').setAttribute('aria-pressed',String(!game.s.mono));
  $('stats').textContent=`You are at sector (${p.X},${p.Y})\n`+
    `  Hit Points: ${number(p.HP)}(${p.MAXHP})  Armor Class: ${p.AC}`+(p.MANA<0?'':`  Mana: ${number(p.MANA)}`)+'\n'+
    `  Str: ${p.Str} Int: ${p.Int} Wis: ${p.Wis} Con: ${p.Con} Dex: ${p.Dex} Chr: ${p.Chr} Stealth: ${p.Stealth}\n`+
    `  Gold: ${p.Gold}  Day: ${p.Day}  Level: ${p.Lev1}  XP: ${p.Exp1}  Food: ${Math.floor(p.Food)}\n`+
    `  ${p.Name} · ${p.difficulty}${p.custom?' / Custom':''} · Total turns: ${p.totalTurns} · Combat rounds: ${p.combatRounds}`;
  const loc=game.s.loc,map=world.map(game),near=world.nearby(active),terrain=$('terrain');terrain.replaceChildren();terrain.dataset.interior=String(loc.type!=='world');terrain.dataset.mapType=loc.type;
  const others=world.s.players.filter(v=>v.id!==active&&v.game?.p?.HP>0&&!v.game.won&&v.game.mode!=='roll'&&v.game.loc.area===loc.area);
  for(let row=0;row<17;row++)for(let col=0;col<17;col++){
    const x=loc.x+col-8,y=loc.y+8-row,inBounds=MythMaps.inside(map,x,y),s=inBounds?map.tiles[y*map.width+x]:loc.type==='world'?'^':'#';
    const other=others.find(v=>v.game.loc.x===x&&v.game.loc.y===y),tile=el('span',other?'@':s);tile.dataset.terrain=s;if(other){tile.dataset.other='true';if(other.game.p.mapColor)tile.style.color=other.game.p.mapColor;}terrain.append(tile);
  }
  $('self').style.color=p.mapColor||'#ffffff';
  $('map').setAttribute('aria-label','17 columns by 17 rows; player centered. '+game.description());
  $('mapCaption').textContent=`17 × 17 · ${loc.type==='world'?'Sector ('+p.X+','+p.Y+')':'Interior ('+loc.x+','+loc.y+')'} · Original world`;
  $('description').textContent=game.description()+(near.length?' Nearby: '+near.map(v=>v.game.p.Name).join(', ')+'.':'');
  $('legend').textContent=loc.type==='world'?'@ character · space plains · & forest · ~ marsh · = desert · # road · . water · ^ mountains · C city · D cave · F dragon fortress':'@ character · # wall · O door/exit · C closed door/castle · L locked door · ^ building · B keeper · | counter · i item · $ gold · < up · > down · ! active trap · T safe trap';
  $('commands').replaceChildren();$('contextActions').replaceChildren();$('movement').replaceChildren();$('market').replaceChildren();
  const fight=world.fightFor(active),mode=game.s.mode;
  $('play').dataset.mode=fight?'combat':mode==='main'&&(game.s.innConfirm||game.s.market&&features.shops)?'trade':mode;
  if(fight){
    const other=world.account(fight.a===active?fight.b:fight.a),yourTurn=fight.turn===active;
    $('battleText').textContent='PLAYER COMBAT: '+other.game.p.Name+'\n'+(yourTurn?'Your turn.':'Waiting for '+other.game.p.Name+'.')+' Opponent statistics are available in Guild.\nRound actions: '+fight.round;
    for(const [key,text] of [['1','Attack'],['2','Flee'],['4','Zap wand'],['5','Healing potion'],['T','Thunderbolt'],['S','Shield'],['H','Heal'],['C','Confuse']]){
      const b=keyChoice(key+') '+text,!yourTurn);$('commands').append(b);
    }
    if(!yourTurn)$('contextActions').append(keyChoice('1) Check opponent / resume fight'));
    $('prompt').textContent=yourTurn?'Combat >':'Waiting >';
  }else if(mode==='main'&&(game.s.innConfirm||game.s.market&&features.shops)){
    $('battleText').textContent='';const view=game.s.innConfirm?game.innView():game.marketView();$('market').append(el('pre',view.text));
    for(const option of view.options){const b=keyChoice(option.key+') '+option.label,option.disabled);b.dataset.tradeKey=option.key;$('market').append(b);}
    $('prompt').textContent='Trade >';
  }else if(mode==='main'){
    $('battleText').textContent='';
    for(const [key,text] of [['H','H)unt'],['S','S)earch Area'],['I','I)nquire'],['C','C) Info on Character'],['P','P)layers'],['U','U)se Object'],['X','X) Change Settings'],['M','M)ove'],['5','5) Rest'],['0','0) Cast'],['?','?) Help'],['Q','Q) Save/Exit'],['K','K) End character'],['Y','Y) Chat Request'],['N','N)otice'],['W','W)rite Message'],['E','E) Enter / door'],['A','A) Attack player']]){
      const b=keyChoice(game.s.expert?key:text);b.dataset.command=key;$('commands').append(b);
    }

    if(loc.type==='dungeon')$('contextActions').append(keyChoice('D) Disarm traps'));
    if(loc.type==='inn'){const b=keyChoice(game.paid()?'R) Room paid — use 5 to rest':'R) Rent room: '+world.s.config.innPrice+' gold',game.paid());$('contextActions').append(b);}
    if(loc.type!=='world'){const b=keyChoice('L) Find exit');$('contextActions').append(b);}
    $('prompt').textContent='>';

  }else {
    const view=game.view();$('battleText').textContent=view.text+(mode==='character'?`\nKeys: ${p.keys}  Rope: ${p.ropes}  Transferable armor bonus: ${p.armorBonus}\nTotal turns: ${p.totalTurns}  Turns left: ${p.moves}  Combat rounds: ${p.combatRounds}`:'');$('prompt').textContent=view.prompt;
    if(['combat','battlecast'].includes(mode)){
      // The cyan option itself is the button; do not repeat bare numbers below it.
      $('battleText').replaceChildren();
      for(const line of view.text.split('\n')){
        const choice=view.keys.find(key=>line.startsWith(key+')'));
        if(choice){const b=keyChoice(line);b.classList.add('combat-choice');$('battleText').append(b);}
        else $('battleText').append(document.createTextNode(line+'\n'));
      }
    }else for(const key of view.keys)$('commands').append(keyChoice(key==='Enter'?'Return':key));
  }
  const notification=unread.length?'\n*** NEW MESSAGE FROM '+unread[unread.length-1].from+' — OPEN MESSAGES ***':'';
  const inBattle=Boolean(fight||['combat','battlecast'].includes(mode)||mode==='heal'&&game.s.healBattle);
  // Old checkpoints may still contain a pre-battle hunger warning. Keep it
  // outside the active combat panel without altering hunger or food rules.
  const visibleLog=inBattle?(game.s.battleDisplay||game.s.log.slice(-2)).filter(line=>!/hungry.*need food/i.test(line)):(game.s.resultDisplay||game.s.log);
  $('messages').textContent=visibleLog.slice(-6).join('\n')+notification;
  $('command').placeholder=game.view().textInput?'Type then press Enter':'Command key';
  if(!$('panel').open)$('command').focus({preventScroll:true});
}
// Fit the complete terminal rather than hiding the prompt below a scrollbar.
// Keep Classic's normal size whenever it fits; smaller viewports scale uniformly.
function fitTerminal(){
  const terminal=$('terminal'),content=$('terminalContent');
  const style=getComputedStyle(terminal),available=terminal.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom)-2;
  if(available<=0)return;
  content.style.zoom='1';
  let scale=1;
  for(let i=0;i<4;i++){
    const height=content.getBoundingClientRect().height;
    if(height<=available+1)break;
    scale*=available/height;content.style.zoom=String(scale);
  }
}
new ResizeObserver(()=>requestAnimationFrame(fitTerminal)).observe($('terminal'));
window.addEventListener('resize',()=>requestAnimationFrame(fitTerminal));
document.fonts.ready.then(()=>requestAnimationFrame(fitTerminal));
function number(n){return Number.isInteger(n)?String(n):n.toFixed(1);}
async function command(key){
  if(activeGame()?.s.innConfirm||activeGame()?.s.market&&world.s.config.features.shops)return act(key);
  if(key==='L'&&activeGame()?.s.loc.type!=='world')return showText('Exit','Find O on the interior map, stand on it and press E. Stairs use < and >.');
  if(key==='?')return showText('Browser guide',MythDocs.guide);
  if(key==='X')return showCharacterSettings();
  if(key==='M')return showText('Movement','7 NW   8 North   9 NE\n4 West 5 Rest    6 East\n1 SW   2 South  3 SE\n\nArrow keys also move. E enters a city, dungeon, building or staircase. Each keypress moves one square and uses one turn, at every level. Diagonal steps change both coordinates by one. Terrain and blocked diagonal corners still stop movement.');
  if(key==='P')return showPlayers();if(key==='W'||key==='Y'||key==='A')return showMessages();
  if(key==='N')return showNotice();return act(key);
}
function showPlayers(){
  const body=panel('Players in this local world');
  if(!active){body.append(el('p','Log in to see characters in the shared world.'));return;}
  const p=world.account(active).game?.p,near=new Set(world.nearby(active).map(a=>a.id));
  for(const a of world.s.players.filter(a=>a.game?.p?.HP>0&&!a.game.won&&a.game.mode!=='roll')){
    body.append(el('p',a.game.p.Name+' — Player: '+a.login+' · '+(world.online.has(a.id)?'online':'offline')+(a.id===active?' (you)':near.has(a.id)?' · nearby':'')));
  }
  body.append(el('p','Guild shows character statistics. Exact distant locations and equipment are not listed here.'));
}
function showMessages(){
  const body=panel('Nearby players / Character mail');if(!activeGame()){body.append(el('p','Create a character first.'));return;}
  const nearby=world.nearby(active);body.append(el('p','Write to a character on your square or within one square, including diagonals.'));
  body.append(el('p','Mail belongs to this character and is cleared when the character dies. Like the original, each character has one pending message; a new message replaces it. Up to ten lines, 60 characters per line.'));
  if(!nearby.length)body.append(el('p','No other characters are nearby.'));
  for(const a of nearby){
    const row=el('div',undefined,'near-row');row.append(el('strong',a.game.p.Name+' · '+(world.online.has(a.id)?'online':'offline')));
    const text=el('textarea');text.rows=2;text.maxLength=600;text.setAttribute('aria-label','Message to '+a.game.p.Name);row.append(text);
    const send=button('Send message',async()=>{await transaction(w=>w.message(active,a.id,text.value,a.game.p.characterId));if(!$('error').textContent){text.value='';row.append(el('p','Message delivered.'));}});send.disabled=!world.s.config.features.messaging;row.append(send);
    const attack=button('Attack player',()=>{
      const confirmBody=panel('Confirm player attack');confirmBody.append(el('p','Attack '+a.game.p.Name+'? Death transfers all possessions and gold to the survivor.'));
      confirmBody.append(button('Confirm attack',async()=>{await transaction(w=>w.attack(active,a.id));if(!$('error').textContent)$('panel').close();}));
    });attack.disabled=!world.s.config.features.pvp;row.append(attack);body.append(row);
  }
  body.append(el('h3','Received messages'));
  const account=world.account(active);for(const m of [...account.mail].reverse())body.append(el('p',(m.read?'':'[NEW] ')+m.from+' — '+m.text));
  if(!account.mail.length)body.append(el('p','No messages received.'));
  if(account.mail.length)body.append(button('Read / Reply / Delete',()=>showReadMail(account.mail[0].id)));
}
function showReadMail(id){
  const message=world.account(active).mail.find(m=>m.id===id);if(!message)return showMessages();
  const body=panel('Mail for '+world.account(active).game.p.Name);$('panel').dataset.mode='mail';
  body.append(el('pre','From: '+message.from+'\n\n'+message.text+'\n\nPlease delete this message if it is no longer necessary.'));
  const again=button('A) Again',()=>showReadMail(id)),del=button('D) Delete',async()=>{await transaction(w=>{w.account(active).mail=w.account(active).mail.filter(m=>m.id!==id);});$('panel').close();}),reply=button('R) Reply',()=>{
    const target=world.nearby(active).find(a=>a.id===message.fromId&&a.game.p.characterId===message.fromCharacterId);if(!target){error('The sending character must be nearby to reply.');return;}
    const b=panel('Reply to '+message.from),text=el('textarea');text.rows=10;text.maxLength=600;text.setAttribute('aria-label','Reply text');b.append(text,button('Send reply',async()=>{await transaction(w=>w.message(active,target.id,text.value,target.game.p.characterId));if(!$('error').textContent)$('panel').close();}));
  }),quit=button('Q) Quit',()=>$('panel').close());
  for(const [key,b] of [['A',again],['D',del],['R',reply],['Q',quit]]){b.dataset.mailKey=key;body.append(b);}
  transaction(w=>{const m=w.account(active).mail.find(m=>m.id===id);if(m)m.read=true;});
}
function showCharacterSettings(){
  const game=activeGame();if(!game)return;const body=panel('Change character settings'),form=el('form');form.style.display='block';
  const nameLabel=el('label','1) Character name'),name=el('input');name.value=game.s.p.Name;name.maxLength=24;nameLabel.append(name);
  const expertLabel=el('label',undefined,'switch'),expert=el('input');expert.type='checkbox';expert.checked=game.s.expert;expertLabel.append(expert,document.createTextNode('3) Expert mode — compact command labels'));
  const displayLabel=el('label','4) Graphics mode'),display=el('select');for(const mode of ['ANSI','ASCII']){const o=el('option',mode);o.value=mode;display.append(o);}display.value=game.s.mono?'ASCII':'ANSI';displayLabel.append(display);
  const oldLabel=el('label','2) Current local password (only to change password)'),old=el('input');old.type='password';old.autocomplete='current-password';oldLabel.append(old);
  const newLabel=el('label','New local game-only password (optional)'),password=el('input');password.type='password';password.autocomplete='new-password';password.maxLength=128;newLabel.append(password);
  const save=el('button','Save character settings');save.type='submit';const status=el('p',undefined,'panel-error');form.append(nameLabel,expertLabel,displayLabel,oldLabel,newLabel,status,save);body.append(form);
  form.addEventListener('submit',async e=>{e.preventDefault();try{
    const id=active,account=world.account(id);let credentials=null;
    if(password.value){if(password.value.length<4)throw Error('Use at least four characters.');if(await digest(old.value,account.salt)!==account.hash)throw Error('Current local password does not match.');const salt=[...crypto.getRandomValues(new Uint8Array(16))].map(v=>v.toString(16).padStart(2,'0')).join('');credentials={salt,hash:await digest(password.value,salt),oldHash:account.hash};}
    await transaction(w=>{w.rename(id,name.value);const a=w.account(id);a.game.expert=expert.checked;a.game.mono=display.value==='ASCII';if(credentials){if(a.hash!==credentials.oldHash)throw Error('Password changed in another session.');a.salt=credentials.salt;a.hash=credentials.hash;}});if(!$('error').textContent)$('panel').close();
  }catch(e){status.textContent=e.message;}});
}
function table(body,head,rows){const wrap=el('div',undefined,'table-wrap'),t=el('table'),thead=el('thead'),tr=el('tr');for(const h of head)tr.append(el('th',h));thead.append(tr);t.append(thead);const tb=el('tbody');for(const row of rows){const r=el('tr');row.forEach(v=>{const cell=el('td');if(v instanceof Node)cell.append(v);else cell.textContent=String(v);r.append(cell);});tb.append(r);}t.append(tb);wrap.append(t);body.append(wrap);}
function ratingLabel(start){
  const rating=MythRating.rate(start),node=el('span',rating?.label||'Not recorded',rating?'challenge-rating '+rating.key:'challenge-rating unrated');
  return node;
}
function rulesSummary(features){
  if(!features)return 'Not recorded';return 'Stealth growth '+(features.stealthProgression?'ON':'OFF')+' · Armor protection '+(features.armorDamageReduction?'ON':'OFF')+' · PvP '+(features.pvp?'ON':'OFF');
}
function appendRuleProfile(body,profile){
  body.append(el('p','World rules at acceptance: '+rulesSummary(profile?.initial)));
  if(profile?.changes?.length){body.append(el('p','Rules changed during this adventure (Custom / mixed rules).'));for(const change of profile.changes)body.append(el('p','Turn '+change.turn+': '+rulesSummary(change.features)));}
}
function appendStatComparison(body,name,start,current,lastLabel,profile=null){
  if(!start&&!current){body.append(el('p',name+' — detailed statistics were not recorded for this older character.'));return;}
  const details=el('details'),summary=el('summary',name+' — accepted / '+lastLabel.toLowerCase()+' statistics'),identity=current||start;
  details.append(summary);if(identity)details.append(el('p',pretty(identity.Race)+' · '+identity.Class1));
  const stats=MythRating.attributes.map(key=>[({Str:'Strength',Int:'Intelligence',Wis:'Wisdom',Con:'Constitution',Dex:'Dexterity',Chr:'Charisma',Stealth:'Stealth'})[key],start?start[key]:'Not recorded',current?current[key]:'Not recorded']);
  stats.push(['Hit Points',start?start.MAXHP:'Not recorded',current?number(current.HP)+' / '+current.MAXHP:'Not recorded'],['Armor Class',start?start.AC:'Not recorded',current?current.AC:'Not recorded'],['Attribute total',start?MythRating.rate(start).total:'Not recorded',current?MythRating.attributes.reduce((n,key)=>n+current[key],0):'Not recorded']);
  table(details,['Characteristic','Accepted roll',lastLabel],stats);appendRuleProfile(details,profile);body.append(details);
}
function showGuild(){
  const body=panel('Guild of the Adventurous');
  body.append(el('pre','Guild of the Adventurous\n'+(world.s.setup?.name||MythData.defaults.bbsname)+' — Operator: '+(world.s.setup?.operator||MythData.defaults.sysopname)),el('p','Living adventurers'));
  body.append(el('p','Character Challenge Rating uses accepted attributes after race/class bonuses and stays fixed. Expand a character for starting/current statistics. Older characters have no recorded starting roll.'));
  const rows=world.guild();body.append(el('p','Current world settings: '+rulesSummary(world.s.config.features)));
  if(rows.length)table(body,['Character','Player','Challenge','Level','Experience','Total turns'],rows.map(r=>[r.name,r.username,ratingLabel(r.startingStats),r.level,r.xp,r.turns]));
  else body.append(el('p','No living characters recorded yet.'));
  for(const row of rows)appendStatComparison(body,row.name,row.startingStats,row.currentStats,'Current',row.currentStats.ruleProfile);
}
function showHistory(){
  const body=panel('Your player record');if(!active){body.append(el('p','Log in to see your past characters.'));return;}
  const heading=el('p'),label=el('label','Past-character record for player'),select=el('select'),records=el('div');
  for(const account of world.s.players){const option=el('option',account.login);option.value=account.id;select.append(option);}select.value=active;label.append(select);body.append(heading,label,records);
  const fill=()=>{
    records.replaceChildren();const account=world.account(select.value),game=account.game,p=game?.p;
    const living=p&&p.HP>0&&!game.won&&!['roll','ended'].includes(game.mode);
    heading.textContent=living?'Current: '+p.Name+' · total turns '+p.totalTurns+' · '+p.moves+' turns left · '+p.combatRounds+' combat rounds.':'No living character for '+account.login+'.';
    table(records,['Adventure','Rules played','Challenge','Level','XP','Total turns','Combat rounds','Outcome'],account.history.map((r,i)=>['#'+(i+1)+' '+r.name,r.difficulty+(r.previousDifficulty?' (previously '+r.previousDifficulty+')':'')+(r.custom?' / Custom':''),ratingLabel(r.startingStats),r.level,r.xp,r.turns,r.combatRounds,r.outcome]));
    account.history.forEach((r,i)=>appendStatComparison(records,'#'+(i+1)+' '+r.name,r.startingStats,r.finalStats,'Final',r.ruleProfile));
  };select.addEventListener('change',fill);fill();
}
function showNotice(){const body=panel('Notice board');body.append(el('p',world.s.notice));if(active){const text=el('textarea');text.maxLength=200;text.rows=3;text.setAttribute('aria-label','New notice');body.append(text,button('Post notice',()=>transaction(w=>{w.s.notice=text.value.trim();})));}}
function showSettings(){
  const body=panel('Game setup — world operator'),form=el('form'),grid=el('div',undefined,'settings-grid');form.style.display='block';body.append(el('p','These settings apply to every player in this world. Up to 100 characters may be alive at once.'),el('p','Rules are chosen when the world is created and remain fixed. On a future server, this menu belongs to the world operator.'));
  body.append(el('h3','World backup / restore'));actions(body,[['Backup world',backupWorld],['Restore world',()=>$('restoreFile').click(),true]]);
  const initial=Boolean(world.s.setup&&!world.s.setup.complete),locked=Boolean(world.s.setup?.locked),worldFields={};
  body.append(el('p',initial?'Choose your settings. Creating the world locks them for every player.':'These settings are locked for this world. Complete reset returns to first-use setup.'));
  if(initial){for(const [key,label,value] of [['name','World / BBS name','The Foxes Den BBS'],['operator','World operator','Mark Fox'],['seed','Map seed (blank for a random world)','']]){const l=el('label',label),input=el('input');input.value=value;input.maxLength=key==='seed'?80:60;input.required=key!=='seed';worldFields[key]=input;l.append(input);form.append(l);}}
  const currentMapSize=world.s.map.width+'x'+world.s.map.height;
  function mapSizeChoice(label){const wrapper=el('label',label),select=el('select');select.setAttribute('aria-label',label);for(const size of MythMaps.worldSizes){const option=el('option',size.label);option.value=size.id;select.append(option);}select.value=currentMapSize;wrapper.append(select);return {wrapper,select};}
  const sizeField=mapSizeChoice('World map size');worldFields.mapSize=sizeField.select;form.append(sizeField.wrapper);
  function destinationCount(label,value){const wrapper=el('label',label),input=el('input');input.type='number';input.min='1';input.max='32';input.step='1';input.required=true;input.value=value;input.setAttribute('aria-label',label);wrapper.append(input);return {wrapper,input};}
  const countCities=world.s.map.sites.filter(s=>s.type==='city').length,countDungeons=world.s.map.sites.filter(s=>s.type==='dungeon').length;
  const citiesField=destinationCount('Cities in new world',countCities),dungeonsField=destinationCount('Dungeon entrances in new world',countDungeons);worldFields.cityCount=citiesField.input;worldFields.dungeonCount=dungeonsField.input;form.append(citiesField.wrapper,dungeonsField.wrapper);

  const fields={};
  for(const [key,label] of [['moves','Turns per new session'],['cityRate','City attacks: % of outside rate'],['dungeonRate','Dungeon attacks: % of outside rate'],['innPrice','Gold per inn visit (meals included)'],['inquireMarkupMin','Inquire minimum markup (%)'],['inquireMarkupMax','Inquire maximum markup (%)'],['startMinX','Starting X minimum'],['startMaxX','Starting X maximum'],['startMinY','Starting Y minimum'],['startMaxY','Starting Y maximum']]){
    const l=el('label',label),input=el('input');input.type='number';input.step='1';input.required=true;input.min=key.startsWith('start')?'-1000000':key==='cityRate'||key==='dungeonRate'?'0':'1';input.max=key.startsWith('start')||key==='moves'||key==='innPrice'?'1000000':'1000';input.value=world.s.config[key];input.name=key;fields[key]=input;l.append(input);grid.append(l);
  }
  sizeField.select.addEventListener('change',()=>{const size=MythMaps.dimensions(sizeField.select.value);citiesField.input.value=size.cityCount;dungeonsField.input.value=size.dungeonCount;for(const [key,value] of Object.entries(MythMaps.startingBounds(size.id)))fields[key].value=value;});
  form.append(grid);const featureFields={};
  for(const [key,label] of Object.entries({cities:'City interiors',dungeons:'Dungeon interiors',shops:'Shops / Inquire catalog',inns:'Paid inn visits with meals',innProtection:'Inn protection against PvP',pvp:'Player-versus-player attacks and loot',messaging:'Nearby character messages',customEncounters:'Use editable creature tables',offlineRest:'Automatic normal rest after offline escape',stealthProgression:'Stealth +1 every 3 levels (maximum 18; no retroactive bonuses)',armorDamageReduction:'Armor reduces physical damage by its bonus (minimum 1 damage per hit)'})){
    const l=el('label',undefined,'switch'),input=el('input');input.type='checkbox';input.checked=world.s.config.features[key];featureFields[key]=input;l.append(input,document.createTextNode(label));form.append(l);
  }
  const lists={};for(const [key,label] of [['monsters','Outside monsters'],['beasts','Outside beasts'],['cityMonsters','City monsters'],['dungeonMonsters','Dungeon monsters']]){
    const details=el('details'),summary=el('summary',label+' — editable text file');details.append(summary,el('p','name HP AC hit damage XP treasure bonus level die minX minY (one creature per line)'));
    const input=el('textarea');input.rows=8;input.value=MythConfig.format(world.s.config[key]);input.setAttribute('aria-label',label);lists[key]=input;details.append(input);textFileControls(details,input,key+'.txt');form.append(details);
  }
  const items=el('textarea');items.rows=12;items.value=MythConfig.formatItems(world.s.config.items);items.setAttribute('aria-label','Shop and Inquire item list');const details=el('details');details.append(el('summary','Shop / Inquire items — editable text file'),el('p','One item per line: id kind amount price shop name. The name may contain spaces. Kinds: food, key, rope, potion, wand, skill, sword, armor, stealth, strength. Shops: general, magical, blacksmith. Shop price is the base; Inquire adds its markup.'),items);textFileControls(details,items,'shop-items.txt');form.append(details);
  const status=el('p',undefined,'panel-error'),save=el('button',initial?'Create world and lock settings':'Save world settings');save.type='submit';form.append(status,save);
  form.addEventListener('submit',async event=>{event.preventDefault();try{const config=MythConfig.copy(world.s.config);for(const [k,v] of Object.entries(fields))config[k]=Number(v.value);for(const [k,v] of Object.entries(featureFields))config.features[k]=v.checked;for(const [k,v] of Object.entries(lists))config[k]=MythConfig.parse(v.value);config.items=MythConfig.parseItems(items.value);MythConfig.validate(config);await transaction(w=>{if(initial)w.completeSetup(config,{name:worldFields.name.value,operator:worldFields.operator.value,seed:worldFields.seed.value.trim()||undefined,mapSize:worldFields.mapSize.value,cityCount:Number(worldFields.cityCount.value),dungeonCount:Number(worldFields.dungeonCount.value)});else{if(w.s.fights.length)throw Error('Finish player fights before changing world rules.');w.configure(config);}});if(!$('error').textContent){$('panel').close();}else status.textContent=$('error').textContent;}catch(e){status.textContent=e.message;}});
  if(locked){const lockedFields=el('fieldset');lockedFields.disabled=true;lockedFields.append(...form.children);form.replaceChildren(lockedFields);save.textContent='Settings locked for this world';}
  body.append(form);
  const maintenance=el('section');maintenance.append(el('h3','Create or rebuild a world'),el('p','Current world seed: '+world.s.seed+' · Map: '+world.s.map.width+' × '+world.s.map.height));
  const newMapSize=mapSizeChoice('New map size'),newCities=destinationCount('Cities in new map',countCities),newDungeons=destinationCount('Dungeon entrances in new map',countDungeons);newMapSize.select.addEventListener('change',()=>{const size=MythMaps.dimensions(newMapSize.select.value);newCities.input.value=size.cityCount;newDungeons.input.value=size.dungeonCount;});maintenance.append(newMapSize.wrapper,newCities.wrapper,newDungeons.wrapper,el('p','Size applies when creating a new map. Rebuilding ends current adventures; existing maps are never resized in place.'));
  actions(maintenance,[['New random map',()=>confirmWorldAction('rebuild',{mapSize:newMapSize.select.value,cityCount:Number(newCities.input.value),dungeonCount:Number(newDungeons.input.value)}),true],['Rebuild same map',()=>confirmWorldAction('rebuild',{seed:world.s.seed,mapSize:currentMapSize,cityCount:countCities,dungeonCount:countDungeons,sameMap:true}),true]]);
  const seedLabel=el('label','Optional seed for a reproducible new world'),seed=el('input');seed.value='';seed.maxLength=80;seedLabel.append(seed);maintenance.append(seedLabel);
  actions(maintenance,[['End all current characters',()=>confirmWorldAction('characters'),true],['Erase player accounts and records',()=>confirmWorldAction('accounts'),true],['Build from entered seed',()=>{if(!seed.value.trim())return error('Enter a seed, or choose New random map above.');confirmWorldAction('rebuild',{seed:seed.value.trim(),mapSize:newMapSize.select.value,cityCount:Number(newCities.input.value),dungeonCount:Number(newDungeons.input.value)});},true]]);if(!locked)actions(maintenance,[['Use default game settings',()=>confirmWorldAction('settings')]]);actions(maintenance,[['Complete reset — erase this world',()=>confirmWorldAction('complete'),true]]);
  maintenance.append(el('p','Rebuilding ends current adventures. Accounts and past records remain. You will be asked before anything is changed.'));maintenance.hidden=initial;body.insertBefore(maintenance,form);
  body.append(button('Export settings text',()=>download('MythLegend-1.2-settings.txt',MythConfig.formatSettings(world.s.config))));
  const importLabel=el('label','Import settings text file'),file=el('input');file.type='file';file.accept='.txt,text/plain';file.disabled=locked;importLabel.append(file);body.append(importLabel);file.addEventListener('change',async()=>{const f=file.files[0];if(!f)return;try{if(f.size>2000000)throw Error('Settings file too large.');const c=MythConfig.parseSettings(await f.text());await transaction(w=>{if(w.s.fights.length)throw Error('Finish fights first.');w.configure(c);});if(!$('error').textContent)$('panel').close();}catch(e){status.textContent=e.message;}});
}
function confirmWorldAction(action,options={}){
  const expected={revision:world.s.revision,epoch:world.s.sessionEpoch};
  const titles={complete:'Erase this entire world?',characters:'End all current adventures?',accounts:'Erase all player accounts?',rebuild:options.seed?'Rebuild this map?':'Make a new random map?',settings:'Use the default game settings?'};
  const warnings={
    complete:'WARNING: This erases the ENTIRE active world.\nALL accounts, characters, Guild entries, past records, messages,\nmap progress and settings will be erased.\nYou must download a backup before confirming.',
    characters:'WARNING: ALL current characters will be removed.\nLiving characters will be recorded as World reset.\nUnfinished characters, messages and fights will be cleared.',
    accounts:'WARNING: ALL player accounts and characters will be erased.\nALL past character records and messages will also be erased.\nEvery player will be logged out.',
    rebuild:'WARNING: ALL current characters will be removed.\nLiving characters will be recorded as World reset.\nUnfinished characters, messages and fights will be cleared.\nExplored caves, opened doors and collected treasure will reset.',
    settings:'Your edited game settings, creatures and shop lists will be replaced.\nStealth growth and armor protection will be turned ON.'
  };
  const kept={complete:'Downloaded backup files will NOT be deleted.\nAfter reset, first-use setup begins with the default settings.',characters:'Player accounts, past records, map and settings will remain.',accounts:'The map and world settings will remain.',rebuild:'Player accounts, past records and world settings will remain.',settings:'Your characters, map and past records will remain.\nExisting adventures will be marked Custom if their rules change.'};
  const prompts={complete:'Do you really want to erase this entire world (y/n)?',characters:'Do you really want to end all current adventures (y/n)?',accounts:'Do you really want to erase all player accounts (y/n)?',rebuild:options.seed?'Do you really want to rebuild this map (y/n)?':'Do you really want to make a new random map (y/n)?',settings:'Do you really want to use the default settings (y/n)?'};
  const body=panel(titles[action]);$('panel').dataset.mode='world-confirm';
  body.append(el('pre',warnings[action],'world-warning'));
  const current=active&&world.account(active).game?.p;
  if(['characters','accounts','rebuild','complete'].includes(action)&&current)body.append(el('p','This includes your character, '+current.Name+'.','world-warning'));
  body.append(el('p',kept[action]));
  if(action==='rebuild')body.append(el('p',(options.seed?'Map seed: '+options.seed:'A new random map will be made.')+' Map size: '+(options.mapSize||world.s.map.width+'x'+world.s.map.height).replace('x',' × ')));
  body.append(el('pre',prompts[action],'world-question'));
  const status=el('p',undefined,'panel-error');status.setAttribute('role','alert');
  let working=false,backedUp=false;
  const yes=button('Y) Yes',async()=>{
    if(working||action==='complete'&&!backedUp)return;working=true;yes.disabled=true;
    try{await transaction(w=>w.adminReset(action,{...options,clearCharacters:action==='rebuild',backupConfirmed:backedUp},expected));if($('error').textContent)status.textContent=$('error').textContent;else $('panel').close();}
    catch(e){status.textContent=e.message;}finally{working=false;yes.disabled=action==='complete'&&!backedUp;}
  }),no=button('N) No — return to the game',()=>$('panel').close()),backup=button('B) Back up the world first',()=>{try{download('MythLegend-before-'+action+'.json',world.snapshot());backedUp=true;yes.disabled=false;status.textContent='Backup download started. Save the file before choosing Y.';}catch(e){status.textContent=e.message;}});
  if(action==='complete')yes.disabled=true;
  for(const [key,b] of [['B',backup],['Y',yes],['N',no]]){b.dataset.worldKey=key;b.className='world-choice'+(key==='Y'?' danger-action':'');}
  body.append(backup,yes,no,status);no.focus({preventScroll:true});
}

function textFileControls(parent,input,name){
  parent.append(button('Export '+name,()=>download(name,input.value+'\n')));
  const label=el('label','Load '+name+' (review below, then Save world settings)'),file=el('input');file.type='file';file.accept='.txt,text/plain';label.append(file);parent.append(label);
  file.addEventListener('change',async()=>{try{const f=file.files[0];if(!f)return;if(f.size>2000000)throw Error('Text file too large.');input.value=await f.text();}catch(e){error(e);}});
}
function download(name,value){const blob=new Blob([typeof value==='string'?value:JSON.stringify(value,null,2)],{type:typeof value==='string'?'text/plain;charset=utf-8':'application/json'}),url=URL.createObjectURL(blob),a=el('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$('loginForm').addEventListener('submit',e=>{e.preventDefault();signIn(false);});$('register').addEventListener('click',()=>signIn(true));
$('creationCommandForm').addEventListener('submit',e=>{e.preventDefault();const value=$('creationCommand').value;$('creationCommand').value='';creationAct(value);});
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing||$('panel').open||!active||!world)return;
  const game=world.account(active).game;if(game?.mode!=='roll')return;
  const key=e.key;if(key==='Tab'){colorFocus=false;return;}
  const navigation=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','PageUp','PageDown','Home','End'];
  if(!colorFocus&&!navigation.includes(key)&&key.toUpperCase()!=='C')return;
  e.preventDefault();e.stopImmediatePropagation();
  const colors=MythConfig.playerColors,reserved=world.reservedColors(active),taken=new Set(colors.flatMap((c,i)=>reserved.has(c.color)?[i]:[]));
  if(key==='Escape'){colorFocus=false;$('creationCommand').focus({preventScroll:true});render();return;}
  if(key==='Enter'){
    if(colorHighlight<0||taken.has(colorHighlight))return;const id=active,color=colors[colorHighlight].color;colorFocus=false;transaction(w=>w.setCharacterColor(id,color));return;
  }
  const movement=key.toUpperCase()==='P'?'PageUp':key.toUpperCase()==='N'?'PageDown':key;
  if(navigation.includes(movement))colorHighlight=MythColorPicker.move(colorHighlight,movement,colors.length,taken);
  else if(key.toUpperCase()==='C')colorHighlight=MythColorPicker.move(colorHighlight,'',colors.length,taken);
  colorFocus=true;if(colorHighlight>=0)colorPage=Math.floor(colorHighlight/32);render();
},true);
$('creationCommand').addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||e.isComposing)return;const game=active&&world.game(active);if(game&&!creationView(game).textInput&&e.key.length===1){e.preventDefault();creationAct(e.key);}});
$('commandForm').addEventListener('submit',e=>{e.preventDefault();const text=$('command').value;$('command').value='';const game=activeGame();if(!game)return;if(game.s.mode==='main'&&!world.fightFor(active))command(text.trim().toUpperCase());else act(text);});
// With Num Lock off, physical keypad digits report navigation keys (End,
// ArrowDown, etc.). Battle choices still use the number printed on the key.
function playKey(e){return /^Numpad[0-9]$/.test(e.code)?e.code.slice(-1):e.key;}
$('command').addEventListener('keydown',e=>{if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||e.isComposing)return;const game=activeGame();if(!game)return;const pressed=playKey(e);if(!game.view().textInput&&pressed.length===1){e.preventDefault();const key=pressed.toUpperCase();if(game.s.mode==='main'&&!world.fightFor(active))command(key);else act(key);}});
document.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||e.repeat||e.isComposing||$('panel').open||!active)return;
  if(e.target.matches('input,textarea,select')&&e.target.id!=='command')return;
  const game=activeGame();if(!game||game.view().textInput)return;
  const move=({ArrowUp:'8',ArrowDown:'2',ArrowLeft:'4',ArrowRight:'6',Home:'7',End:'1',PageUp:'9',PageDown:'3',Clear:'5'})[e.key];
  if(move&&game.s.mode==='main'&&!world.fightFor(active)){e.preventDefault();act(move);return;}
  const pressed=playKey(e);
  if(pressed.length===1){e.preventDefault();const key=pressed.toUpperCase();if(game.s.mode==='main'&&!world.fightFor(active))command(key);else act(key);}
});
$('logout').addEventListener('click',()=>logout());$('closePanel').addEventListener('click',()=>$('panel').close());$('panel').addEventListener('close',()=>$(active?($('creation').hidden?'command':'creationCommand'):(world?.s.setup&&!world.s.setup.complete?'startWorldSetup':'loginName')).focus({preventScroll:true}));
$('fullscreen').addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $('gameWindow').requestFullscreen();}catch(e){error('Use the browser full-screen command if full screen is unavailable.');}});
$('guide').addEventListener('click',()=>showText('MythLegend 1.2 1.2000 — Guide',MythDocs.guide));$('license').addEventListener('click',()=>showText('License & original-author credits',MythDocs.license));
$('instructions').addEventListener('click',()=>showText('Original v0.95 instructions',MythData.instructions));
$('players').addEventListener('click',showPlayers);$('mail').addEventListener('click',showMessages);$('guild').addEventListener('click',showGuild);$('history').addEventListener('click',showHistory);$('settings').addEventListener('click',showSettings);$('refreshWorld').addEventListener('click',()=>refresh());
$('readMail').addEventListener('click',()=>{const m=active&&world.account(active).mail[0];if(m)showReadMail(m.id);});
$('panel').addEventListener('keydown',e=>{if($('panel').dataset.mode!=='mail'||e.target.matches('input,textarea,select')||e.ctrlKey||e.altKey||e.metaKey)return;const key=e.key.toUpperCase(),b=$('panel').querySelector('[data-mail-key="'+key.replace(/[^A-Z]/g,'')+'"]');if(b){e.preventDefault();b.click();}});
$('panel').addEventListener('keydown',e=>{if($('panel').dataset.mode!=='world-confirm'||e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.target.matches('input,textarea,select'))return;const key=e.key.toUpperCase();if(!['Y','N','B'].includes(key))return;const choice=$('panel').querySelector('[data-world-key="'+key+'"]');if(choice&&!choice.disabled){e.preventDefault();choice.click();}});
for(const mode of ['ascii','ansi'])$(mode).addEventListener('click',()=>{if(activeGame())transaction(w=>{w.account(active).game.mono=mode==='ascii';});else{$('gameWindow').dataset.display=mode;document.body.dataset.display=mode;}});
document.addEventListener('keydown',e=>{if(!world?.s.setup||world.s.setup.complete||$('panel').open||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;const key=e.key.toUpperCase();if(key==='S'){e.preventDefault();showSettings();}else if(key==='R'){e.preventDefault();$('restoreFile').click();}});
$('chooseEdition').addEventListener('click',showEditions);$('startWorldSetup').addEventListener('click',showSettings);$('restoreFirstWorld').addEventListener('click',()=>$('restoreFile').click());
$('restoreFile').addEventListener('change',async()=>{const f=$('restoreFile').files[0];if(!f)return;try{
  if(f.size>8000000)throw Error('Backup is too large.');const restored=new MythWorld(JSON.parse(await f.text())).snapshot(),expected={revision:world.s.revision,epoch:world.s.sessionEpoch};
  const body=panel('Replace this local world?');body.append(el('p','Restore replaces local accounts, characters, messages, settings and maps, and logs out all player tabs. Download a backup first. Classic and Reconstructed saves remain separate; Reconstructed backups cannot be imported.','world-warning'),button('Back up current world',()=>download('MythLegend-before-restore.json',world.snapshot())),button('Confirm restore',async()=>{
    await transaction(w=>{if(w.s.revision!==expected.revision||w.s.sessionEpoch!==expected.epoch)throw Error('The world changed. Review and confirm restore again.');w.restoreSnapshot(restored);});if(!$('error').textContent)$('panel').close();
  },true));
}catch(e){error(e);}finally{$('restoreFile').value='';}});
window.addEventListener('storage',e=>{if(e.key===STORE)refresh();});window.addEventListener('focus',()=>{if(ready)refresh();});
window.addEventListener('pagehide',()=>{if(releaseCharacter)releaseCharacter();releaseCharacter=null;active=null;channel?.postMessage('presence');});
window.addEventListener('pageshow',()=>{if(ready)refresh();});
(async()=>{try{
  if(!navigator.locks||!crypto.subtle)throw Error('This browser needs Web Locks and Web Crypto. Use a current Chrome, Edge or Firefox browser.');
  await navigator.locks.request(WRITE,()=>{world=load();const normalized=JSON.stringify(world.s);if(localStorage.getItem(STORE)!==normalized)localStorage.setItem(STORE,normalized);});
  if(typeof BroadcastChannel!=='undefined'){channel=new BroadcastChannel(STORE);channel.onmessage=()=>refresh();}
  ready=true;world.online=await onlineIds();render();if(!world.s.setup.complete)showSettings();
}catch(e){error(e);$('saveStatus').textContent='Could not load local storage. No existing save was overwritten.';}})();
