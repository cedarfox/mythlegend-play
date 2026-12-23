/* MythLegend edition landing page. Copyright 2026 Mark Fox / Foxware.
 * No game state or browser storage is read or changed by this page. */
'use strict';
document.addEventListener('keydown',event=>{
  if(event.ctrlKey||event.altKey||event.metaKey||event.repeat||event.isComposing)return;
  if(event.target.closest('input,textarea,select,[contenteditable="true"]'))return;
  const edition=event.key==='1'?'classic':event.key==='2'?'reconstructed':null;
  if(edition){event.preventDefault();document.querySelector('[data-choice="'+edition+'"]').click();}
});
