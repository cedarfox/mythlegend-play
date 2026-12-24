/* Copyright (c) 2026 Mark Fox / Foxware. See LICENSE.txt. */
'use strict';
const SAVE_KEY='foxware.mythlegend095.browser.v1';
const $=id=>document.getElementById(id);
let storageError='',game;
try {const saved=localStorage.getItem(SAVE_KEY);game=new MythGame(saved?JSON.parse(saved):null);}
catch(e){game=new MythGame();storageError='Could not load a checkpoint. Use Restore save if you have a backup.';}
const guide=`MYTHLEGEND CLASSIC 0.95 — BROWSER EDITION

Based on the original MythLegend game by Mark Fox / Foxware,
copyright 1989, 1990. Browser adaptation copyright 2026 Mark Fox / Foxware.
This is an author-authorized single-player browser adaptation of the
recovered ARexx source. It is a first playtest build, not an Amiga emulator.
The terminal arrangement and original ASCII title are retained. The font
and colors are a reconstruction using your computer's system fonts.

START
Press N, type your character name and Enter, choose a race and class,
then accept your rolled statistics with Y or reroll with N.

CONTROLS (press a key or click a command)
7 Northwest    8 North       9 Northeast
4 West         5 Rest        6 East
1 Southwest    2 South       3 Southeast

H Hunt for food       S Search countryside     I Inquire / shops
C Character / items   U Use a healing potion   0 Cast spells
F Fight a monster     M Go to sector 0,0       E Enter dragon's lair
X Settings            ? Full menu             Q Save / quit
K End character (confirmation required)
P Local character     N Local notice
Y Sysop chat and W BBS mail are unavailable in single-player mode.

Character names and healing amounts need Enter. Other menu keys act
immediately. Num Lock must be on for the numeric keypad, or use the
number row / on-screen buttons. Combat has its own numbered choices.
The original Instructions button reproduces the recovered player manual.

PLAYING
Explore, hunt to replenish food, rest to recover hit points and mana,
and gain experience from combat. Moving farther changes the creatures
you can encounter. Each move is one square and one turn at every level; diagonals change both coordinates by one.
The dragon is at sector 0,0. M moves there directly, as in v0.95;
it is extremely dangerous to enter the lair before you are ready.
There is no scrolling map in the recovered v0.95 game.

ORIGINAL LOCATION-BASED CREATURE STRENGTH
Monsters add Y / 3 to their base hit points. If the result is negative,
the original code resets it to 10 HP. Beasts add X / 3 to their base
hit points, with a minimum of 20 HP.

Both add X + Y to their base experience reward. Minimum rewards are
20 XP for monsters and 100 XP for beasts. Creature-file minimum X and
Y values separately restrict which creatures can appear.

The original Snake has 1 base HP and 600 base XP. At sector (30,30),
it has 20 encounter HP and awards 660 XP. At (-30,-30), it still has
20 HP but awards 540 XP. Negative coordinates reduce the coordinate
bonuses; the minimums and monster reset still apply. Base creature-file
stats are not final encounter values.

North increases monster HP; east increases beast HP. Both directions
increase XP rewards. South/west generally reduce these values, subject
to the minimums and reset above. This is not distance-from-start or
direct character-level scaling. The different X/Y formulas may have
been intentional; their purpose is not explained in the source. They
are preserved as original behavior, not treated as a confirmed bug.

SAVE / QUIT VERSUS BROWSER CHECKPOINT
The original rules are retained: Q only saves a character at level 1
or higher; quitting at level 0 discards the character after confirmation.
A session has 75 moves by default. Game setup can change the next session's
allowance. A saved level 1+ character can start a new session.

Separately, the browser keeps a local checkpoint after each action,
including during level 0 and combat, so you can close the tab and return
to the same unfinished session. This does not reset the move allowance.
Death, retirement, and confirmed level 0 quitting end that checkpoint's
playable adventure. New adventure replaces the one local character.

Use Backup save to download a portable JSON checkpoint. Use Restore save
to load one. Browser storage can be cleared or unavailable, especially
in private browsing; keep backups. Saves from different browsers or file
locations are not automatically shared. No saves leave your computer.

OFFLINE
Extract the complete ZIP, then open index.html. There is no installation,
account, BBS, SkyTerm, Skyline, emulator, network service, or paid component.
Keep all package files together. To remove it, delete the extracted folder;
browser site data / downloaded save backups are separate.

GAME SETUP — ORIGINAL OPERATOR OPTIONS
Use Game setup above the terminal to change the board/operator names,
moves per session, Guild threshold, monster/beast counts, dragon HP and
dragon gold. Counts select the FIRST N entries, not the number of battles.
The expandable table editors reproduce the original editable creature files.
Save setup validates every row and preserves your active session's moves.
An ongoing encounter keeps its existing opponent. Guild records are local.

The included settings.js is an editable offline settings file. Local saved
settings take precedence; Game setup > Load settings.js > Save setup applies
that file. Original 0.95 defaults restores the recovered configuration.
Settings and Guild records are included in Backup save / Restore save.
See CONFIGURATION.txt for the original values and creature-file format.

LINUX
The same game files are designed to run in a modern Linux browser by
opening index.html. The custom .ico is for Windows shortcuts. Linux has
not been tested directly; no Windows compatibility layer is required.

ACCURACY
The source's creature tables, 32 experience thresholds, race/class
adjustments, food use, movement, damage, shops, and spell unlocks are used.
Documented fixes and platform adaptations are listed in CHANGES.txt.
Unusual original rules, including a natural 1 hitting in combat, remain.
This first build needs your playtesting; full end-to-end Amiga parity
has not been established. The original archive remains unchanged.

SHARING
Free personal play and free sharing of complete unchanged packages only.
No commercial use or modifications without written permission.
See LICENSE.txt for the full terms. This is not an open-source license.`;
const license=`MYTHLEGEND — LICENSE & CREDITS

Based on the original MythLegend game by Mark Fox / Foxware.
Copyright (c) 1989, 1990 Mark Fox / Foxware.
Author-authorized browser adaptation/reconstruction, copyright (c) 2026
Mark Fox / Foxware.
The recovered v0.95 source bears its original 1989 notice. Classic and
Reconstructed are adaptations of the original copyrighted game;
Reconstructed is not the recovered original MythLegend 1.0.
Original story, design, code, creature tables and ASCII title: Mark Fox.
Browser port and verification: developed with Codex at Mark Fox's request.

FREE PERSONAL PLAY AND UNCHANGED SHARING ONLY
You may play for free for personal, noncommercial use and share complete,
unchanged copies free of charge, retaining the license and credits.
Free noncommercial hosting of unchanged browser editions is permitted.
No commercial use, sale, monetized access, or modifications, translations,
ports, adaptations, or distribution of modified copies without written
permission from Mark Fox / Foxware. Normal play, save files, settings,
supplied personal-use editors, and browser execution are permitted.
Keep the original-author credit accessible in all copies and hosted editions.
All other rights are reserved.

The full license is included in LICENSE.txt. It covers this game and
adaptation; unrelated Foxware games and separately licensed third-party
components are not covered. Source availability does not make it open source.
Provided as is, to the extent permitted by applicable law.

SOURCE
MythLegend v0.95 recovered archive myth.lzh:
https://discmaster.textfiles.com/file/21003/BS1%20part%2058.zip/BS1%20part%2058/C-net%20Amiga%201.2.adf/ARexxFiles/myth.lzh
Archive SHA-256:
B94DD35066E05FCAA92A4A57F1ACBCADFC9A5BF6F0C11EDB16569988516610C2

No third-party JavaScript libraries or fonts are included.
The browser itself remains subject to its own terms.`;
function persist(){
  try{localStorage.setItem(SAVE_KEY,JSON.stringify(game.snapshot()));storageError='';}
  catch(e){storageError='Browser storage unavailable — use Backup save before closing.';}
}
function render(){
  const v=game.view();
  $('edition').textContent=game.s.config.bbsname+' · Single player';
  $('edition').title='Operator: '+game.s.config.sysopname;
  $('screen').textContent=v.text;$('messages').textContent=v.log;$('prompt').textContent=v.prompt;
  document.body.classList.toggle('mono',!!game.s.mono);
  $('command').value='';$('command').maxLength=game.s.mode==='heal'?12:game.s.mode==='notice'?61:24;
  $('command').setAttribute('aria-label',v.prompt);
  $('command').placeholder=v.textInput?'Type here, then press Enter':'Press a command key';
  $('saveStatus').textContent=storageError || (game.s.p?'Checkpoint on this device · '+game.s.p.moves+' moves left':'Local single-player · Offline ready');
  $('keypad').replaceChildren();
  const labels={H:'Hunt',S:'Search',I:'Inquire',C:'Character',U:'Use',M:'Go to 0,0',F:'Fight',X:'Settings',Q:'Quit'};
  v.keys.forEach(k=>{const b=document.createElement('button');b.type='button';b.textContent=k==='Enter'?'Return ↵':k+(v.mode==='main'?' '+(labels[k]||({'5':'Rest','0':'Cast'})[k]||''):'');b.addEventListener('click',()=>act(k==='Enter'?'':k));$('keypad').append(b);});
  if(v.mode==='main'){
    for(const [k,label] of [['7','NW'],['8','N'],['9','NE'],['4','W'],['6','E'],['1','SW'],['2','S'],['3','SE']]){
      const b=document.createElement('button');b.type='button';b.textContent=k+' '+label;b.setAttribute('aria-label','Move '+label+' ('+k+')');b.addEventListener('click',()=>act(k));$('keypad').append(b);
    }
    if(game.s.p.X===0&&game.s.p.Y===0){const b=document.createElement('button');b.textContent='E Enter lair';b.addEventListener('click',()=>act('E'));$('keypad').append(b);}
  }
  $('command').focus({preventScroll:true});
}
function act(value){game.input(value);persist();render();}
function showDocument(title,text){$('documentTitle').textContent=title;$('documentText').textContent=text;$('document').showModal();$('closeDocument').focus();}
$('commandForm').addEventListener('submit',e=>{e.preventDefault();act($('command').value);});
$('command').addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing||e.repeat)return;
  if(!game.view().textInput && e.key.length===1){e.preventDefault();act(e.key);}
});
$('instructions').addEventListener('click',()=>showDocument('Original v0.95 instructions',MythData.instructions));
$('guide').addEventListener('click',()=>showDocument('Browser play guide',guide));
$('license').addEventListener('click',()=>showDocument('License & credits',license));
$('closeDocument').addEventListener('click',()=>$('document').close());
$('document').addEventListener('close',()=>$('command').focus({preventScroll:true}));
$('fullscreen').addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.querySelector('main').requestFullscreen();}catch(e){showDocument('Full screen','Your browser does not allow full screen here. You can use its own full-screen command.');}});
$('backup').addEventListener('click',()=>{
  const blob=new Blob([JSON.stringify(game.snapshot(),null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download='MythLegend095-'+(game.s.p?.Name||'checkpoint').replace(/[^A-Z0-9_-]/g,'_')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
$('restore').addEventListener('click',()=>$('restoreFile').click());
$('restoreFile').addEventListener('change',async()=>{
  const f=$('restoreFile').files[0];if(!f)return;
  try{
    if(f.size>1000000)throw Error('Save file is too large.');
    const restored=new MythGame(JSON.parse(await f.text()));
    if(game.s.p && !window.confirm('Replace the current local checkpoint with this save?'))return;
    game=restored;persist();render();
  }catch(e){showDocument('Could not restore save',e.message);}
  finally{$('restoreFile').value='';}
});
render();
