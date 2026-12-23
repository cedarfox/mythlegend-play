/* Author/operator configuration UI. No server or network calls. See LICENSE.txt. */
'use strict';
const setupKeys=['bbsname','sysopname','moves','levhigh','monnumb','beanumb','dragHP','dragGold'];
function fillSetup(config){
  const c=MythGame.validateConfig(config);
  for(const k of setupKeys)$('cfg-'+k).value=c[k];
  for(const k of ['monsters','beasts'])$('cfg-'+k).value=MythGame.formatCreatures(c[k]);
  $('setupError').textContent='';
}
$('setup').addEventListener('click',()=>{fillSetup(game.s.config);$('setupDialog').showModal();$('cfg-bbsname').focus();});
$('cancelSetup').addEventListener('click',()=>$('setupDialog').close());
$('setupDialog').addEventListener('close',()=>$('command').focus({preventScroll:true}));
$('originalDefaults').addEventListener('click',()=>fillSetup(MythData.defaults));
$('fileDefaults').addEventListener('click',()=>{
  try{fillSetup(MythSettings);}catch(e){$('setupError').textContent=e.message;}
});
$('setupForm').addEventListener('submit',e=>{
  e.preventDefault();
  try{
    const c={};
    for(const k of setupKeys)c[k]=['bbsname','sysopname'].includes(k)?$('cfg-'+k).value.trim():Number($('cfg-'+k).value);
    for(const k of ['monsters','beasts'])c[k]=MythGame.parseCreatures($('cfg-'+k).value);
    game.configure(c);persist();$('setupDialog').close();render();
  }catch(error){$('setupError').textContent=error.message;}
});
$('guild').addEventListener('click',()=>{
  const records=game.s.guild;
  const text='Guild of the Adventurous\n'+game.s.config.bbsname+' — Operator: '+game.s.config.sysopname+
    '\n\nCurrent threshold: level must be greater than '+game.s.config.levhigh+'.\n'+
    'Characters are recorded when their adventures end by death or retirement.\n\n'+
    (records.length?records.map(r=>`${r.name} — level ${r.level}, ${r.xp} experience (${r.outcome})`).join('\n'):'No qualifying characters recorded yet.');
  showDocument('Guild of the Adventurous',text);
});
