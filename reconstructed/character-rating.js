/* Character Challenge Rating v1. Copyright (c) 2026 Mark Fox / Foxware.
 * Descriptive starting-roll estimate only; never changes combat or XP. */
(function(g){
  'use strict';
  const node=typeof module!=='undefined',C=node?require('./config.js'):g.MythConfig;
  const D=node?require('./classic/original-data.js'):g.MythData;
  const data=node?require('./rating-data.js'):g.MythRatingData;
  const attributes=['Str','Int','Wis','Con','Dex','Chr','Stealth'];
  const clamp=x=>Math.max(0,Math.min(1,x));
  const labels=[['most-challenging','Most Challenging'],['challenging','Challenging'],['typical','Typical'],['favorable','Favorable']];
  function score(s){
    const cleric=s.Class1!=='Mage'&&s.Race!=='Elf'&&(s.Class1==='Cleric'||s.Race==='Half_Elf');
    return 35*clamp((1-C.outsideChance(s.Stealth))/.875)+25*clamp((s.MAXHP-7)/13)+
      20*clamp((s.Str-5)/13)+(cleric?10:15)*clamp((s.Con-5)/13)+
      5*clamp((13-s.AC)/7)+(cleric?5*clamp((s.Wis-5)/13):0);
  }
  function valid(s){
    return Boolean(s&&s.version===1&&D.races.includes(s.Race)&&D.classes.includes(s.Class1)&&
      attributes.every(k=>Number.isInteger(s[k])&&s[k]>=(k==='Stealth'?1:5)&&s[k]<=18)&&
      Number.isInteger(s.MAXHP)&&s.MAXHP>=7&&s.MAXHP<=20&&Number.isInteger(s.AC)&&s.AC>=6&&s.AC<=13);
  }
  function capture(p){
    const s={version:1,Race:p.Race,Class1:p.Class1,MAXHP:p.MAXHP,AC:p.AC};
    for(const k of attributes)s[k]=p[k];if(!valid(s))throw Error('Invalid starting character statistics.');return s;
  }
  function validFinal(s){return Boolean(s&&D.races.includes(s.Race)&&D.classes.includes(s.Class1)&&[...attributes,'HP','MAXHP','AC'].every(k=>Number.isFinite(s[k])&&Math.abs(s[k])<=1e15)&&s.MAXHP>=1);}
  function rate(s){
    if(!s)return null;if(!valid(s))throw Error('Invalid starting character statistics.');
    const value=score(s),thresholds=data.thresholds[s.Class1];
    const index=value<=thresholds[0]?0:value<=thresholds[1]?1:value<=thresholds[2]?2:3;
    const [key,label]=labels[index];return {key,label,score:value,total:attributes.reduce((n,k)=>n+s[k],0),version:1};
  }
  const api={attributes,score,valid,validFinal,capture,rate,data};g.MythRating=api;if(node)module.exports=api;
})(globalThis);
