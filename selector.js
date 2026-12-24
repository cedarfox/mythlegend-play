/* MythLegend edition landing page. Copyright 2026 Mark Fox / Foxware.
 * Storage is changed only through the explicitly confirmed local-data control. */
'use strict';
document.addEventListener('keydown',event=>{
  if(document.querySelector('dialog[open]'))return;
  if(event.ctrlKey||event.altKey||event.metaKey||event.repeat||event.isComposing)return;
  if(event.target.closest('input,textarea,select,[contenteditable="true"]'))return;
  const edition=event.key==='1'?'classic':event.key==='2'?'reconstructed':event.key==='3'?'mythlegend12':null;
  if(edition){event.preventDefault();document.querySelector('[data-choice="'+edition+'"]').click();}
});

document.getElementById('clearLocalData').onclick=()=>FoxwareLocalData.open('mythlegend');
if(location.hash==='#local-data')FoxwareLocalData.open('mythlegend');
