/* Keyboard color navigation. Mark Fox / Foxware. */
(function(g){
  'use strict';
  function move(index,key,count,taken,columns=8,pageSize=32){
    const available=i=>!taken.has(i),wrap=i=>(i%count+count)%count;
    if(!Array.from({length:count},(_,i)=>i).some(available))return -1;
    if(key==='Home')return Array.from({length:count},(_,i)=>i).find(available);
    if(key==='End')return Array.from({length:count},(_,i)=>count-1-i).find(available);
    const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-columns,ArrowDown:columns,PageUp:-pageSize,PageDown:pageSize}[key];
    if(!delta)return available(index)?index:move(index,'ArrowRight',count,taken,columns,pageSize);
    let candidate=wrap(index+delta);for(let n=0;n<count;n++){if(candidate!==index&&available(candidate))return candidate;candidate=wrap(candidate+delta);}
    candidate=wrap(index+Math.sign(delta));for(let n=0;n<count;n++){if(available(candidate))return candidate;candidate=wrap(candidate+Math.sign(delta));}
    return -1;
  }
  const api={move};g.MythColorPicker=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
