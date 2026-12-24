/* Copyright (c) 2026 Mark Fox / Foxware. See LICENSE.txt. */
(function(g){
  'use strict';
  const D=typeof module!=='undefined'?require('./classic/original-data.js'):g.MythData;
  const Game=typeof module!=='undefined'?require('./classic/engine.js'):g.MythGame;
  const copy=v=>JSON.parse(JSON.stringify(v));
  const row=(name,hp,ac,hit,damage,xp,die=6)=>({name,hp,ac,hit,damage,xp,treasure:2,bonus:2,level:1,die,minX:-1000000,minY:-1000000});
  const playerColors=typeof module!=='undefined'?require('./player-color-data.js'):g.MythPlayerColors;
  const defaults={version:1,moves:9999,cityRate:10,dungeonRate:100,innPrice:20,inquireMarkupMin:10,inquireMarkupMax:40,startMinX:-38,startMaxX:-33,startMinY:-30,startMaxY:-26,
    features:{cities:true,dungeons:true,shops:true,inns:true,innProtection:true,pvp:false,messaging:true,customEncounters:true,offlineRest:true,stealthProgression:true,armorDamageReduction:true},
    monsters:copy(D.monsters),beasts:copy(D.beasts),
    cityMonsters:[row('Rat',1,7,20,-4,400),row('Raccoon',2,7,20,-3,450),row('Monkey',2,6,20,-3,500),{...copy(D.beasts[0]),treasure:0,bonus:0},row('Bandit',4,5,19,0,1500)],
    dungeonMonsters:copy(D.monsters.filter(r=>['Kobold','Goblin','Orc','Ogre','Novice_Rogue','Novice_Mage','Floating_Eye','Troll','Stone_Giant','Mage'].includes(r.name))),
    items:[
      {id:'food',name:'10 food',kind:'food',amount:10,price:5,shop:'general'},
      {id:'key',name:'Dungeon key',kind:'key',amount:1,price:15,shop:'general'},
      {id:'rope',name:'Rope',kind:'rope',amount:1,price:25,shop:'general'},
      {id:'potion',name:'Healing potion',kind:'potion',amount:1,price:70,shop:'magical'},
      {id:'wand',name:'Single-use magical wand',kind:'wand',amount:1,price:400,shop:'magical'},
      {id:'stealth-potion',name:'Stealth potion +1',kind:'stealth',amount:1,price:500,shop:'magical'},
      {id:'strength-potion',name:'Strength potion +1',kind:'strength',amount:1,price:500,shop:'magical'},
      {id:'skill',name:'Fighting-skill potion',kind:'skill',amount:1,price:250,shop:'magical'},
      ...[100,300,600,950,1350,1900,3200].map((price,i)=>({id:'sword'+(i+1),name:'Sword +'+(i+1),kind:'sword',amount:i+1,price,shop:'blacksmith'})),
      {id:'armor1',name:'Enchanted leather armor +1',kind:'armor',amount:1,price:150,shop:'blacksmith'},
      {id:'armor2',name:'Enchanted armor +2',kind:'armor',amount:2,price:600,shop:'blacksmith'},
      {id:'armor3',name:'Enchanted armor +3',kind:'armor',amount:3,price:2400,shop:'blacksmith'},
      {id:'armor4',name:'Enchanted armor +4',kind:'armor',amount:4,price:9600,shop:'blacksmith'}
    ]};
  function validate(value){
    if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Invalid world settings.');
    const c=copy(value);
    if(c.features)delete c.features.difficulties; // Earlier presets no longer partition the world.
    if(c.inquireMarkupMin===undefined&&c.inquireMarkupMax===undefined){
      const legacy=c.inquireMarkup===undefined||c.inquireMarkup===25?null:c.inquireMarkup;
      c.inquireMarkupMin=legacy??10;c.inquireMarkupMax=legacy??40;
    }
    delete c.inquireMarkup;
    if(c.features&&c.features.stealthProgression===undefined)c.features.stealthProgression=false;
    if(c.features&&c.features.armorDamageReduction===undefined)c.features.armorDamageReduction=false;
    for(const key of ['startMinX','startMaxX','startMinY','startMaxY'])if(c[key]===undefined)c[key]=defaults[key];
    for(const [key,min,max] of [['moves',1,1000000],['cityRate',0,1000],['dungeonRate',0,1000],['innPrice',1,1000000],['inquireMarkupMin',1,1000],['inquireMarkupMax',1,1000]])
      if(!Number.isSafeInteger(c[key])||c[key]<min||c[key]>max)throw Error(key+' must be a whole number from '+min+' to '+max+'.');
    for(const key of ['startMinX','startMaxX','startMinY','startMaxY'])if(!Number.isSafeInteger(c[key])||Math.abs(c[key])>1000000)throw Error(key+' must be a whole coordinate between -1000000 and 1000000.');
    if(c.startMinX>c.startMaxX||c.startMinY>c.startMaxY)throw Error('Starting minimums must not exceed maximums.');
    if(c.inquireMarkupMin>c.inquireMarkupMax)throw Error('Inquire markup minimum must not exceed its maximum.');
    if(c.version!==1||!c.features||Object.keys(defaults.features).some(k=>typeof c.features[k]!=='boolean'))throw Error('Invalid feature switches.');
    for(const key of ['monsters','beasts','cityMonsters','dungeonMonsters']){
      if(!Array.isArray(c[key])||c[key].length<1||c[key].length>500)throw Error(key+' needs 1–500 rows.');
      c[key]=Game.validateConfig({monsters:c[key],monnumb:c[key].length}).monsters;
    }
    if(!Array.isArray(c.items)||c.items.length<1||c.items.length>200)throw Error('Shop list needs 1–200 items.');
    const ids=new Set();for(const item of c.items){
      if(!item||typeof item.id!=='string'||!/^[a-zA-Z0-9_-]{1,30}$/.test(item.id)||ids.has(item.id)||typeof item.name!=='string'||!item.name.trim()||item.name.length>70||!['food','key','rope','potion','wand','skill','sword','armor','stealth','strength'].includes(item.kind)||!['general','magical','blacksmith'].includes(item.shop)||!Number.isSafeInteger(item.price)||item.price<1||item.price>1000000000||!Number.isSafeInteger(item.amount)||item.amount<1||item.amount>1000)throw Error('Invalid or duplicate shop item.');ids.add(item.id);
    }
    return c;
  }
  function placementCoordinate(value,axis,map){
    const length=axis==='x'?map.width:map.height,origin=map[axis==='x'?'originX':'originY']??0;
    if(value<0)return Math.min(value,origin+1);
    const low=origin+Math.ceil(length*.1),high=origin+length/2+Math.floor((length/2-2)*.85);
    return low+Math.round(Math.min(1,value/710)*(high-low));
  }
  function fitPlacements(config,map,previousMap){
    for(const kind of ['monsters','beasts'])for(const row of config[kind]||[]){const original=defaults[kind].find(r=>r.name===row.name);if(!original)continue;
      const previous=previousMap?[placementCoordinate(original.minX,'x',previousMap),placementCoordinate(original.minY,'y',previousMap)]:null;
      if(row.minX===original.minX&&row.minY===original.minY||previous&&row.minX===previous[0]&&row.minY===previous[1]){row.minX=placementCoordinate(original.minX,'x',map);row.minY=placementCoordinate(original.minY,'y',map);}
    }return config;
  }
  function outsideChance(stealth){let n=0;for(let r=5;r<=20;r++)if(r>stealth)n++;return n/16;}
  function chance(c,p,area,eligible=true){
    if(!eligible||['inn','shop'].includes(area)||p.Cloak)return 0;
    const rate=area==='city'?c.cityRate/100:area==='dungeon'?c.dungeonRate/100:1;
    return Math.min(1,outsideChance(p.Stealth)*rate);
  }
  const settingKeys=['moves','cityRate','dungeonRate','innPrice','inquireMarkupMin','inquireMarkupMax','startMinX','startMaxX','startMinY','startMaxY'];
  const creatureKeys=['monsters','beasts','cityMonsters','dungeonMonsters'];
  function textLines(text){
    if(typeof text!=='string'||text.length>2000000)throw Error('Settings text is too large or invalid.');
    return text.replace(/^\uFEFF/,'').split(/\r?\n/).map((text,i)=>({text:text.trim(),line:i+1})).filter(r=>r.text&&!r.text.startsWith('#'));
  }
  function parseItems(text){
    const rows=textLines(text).map(r=>{
      const m=r.text.match(/^(\S+)\s+(\S+)\s+(-?\d+)\s+(-?\d+)\s+(\S+)\s+(.+)$/);
      if(!m)throw Error('Shop row '+r.line+' needs: id kind amount price shop name.');
      return {id:m[1],kind:m[2],amount:Number(m[3]),price:Number(m[4]),shop:m[5],name:m[6]};
    });
    return validate({...copy(defaults),items:rows}).items;
  }
  function formatItems(items){
    const rows=validate({...copy(defaults),items}).items;
    if(rows.some(r=>/[\r\n]/.test(r.name)))throw Error('Shop names must fit on one line.');
    return rows.map(r=>[r.id,r.kind,r.amount,r.price,r.shop,r.name].join(' ')).join('\n');
  }
  function formatSettings(value){
    const c=validate(value);
    return '# MythLegend Reconstructed settings — plain text, format 1\n'+
      '# Lines beginning with # are comments. Features use on or off.\n\n[settings]\n'+
      settingKeys.map(k=>k+' '+c[k]).join('\n')+'\n\n[features]\n'+
      Object.keys(defaults.features).map(k=>k+' '+(c.features[k]?'on':'off')).join('\n')+'\n\n'+
      creatureKeys.map(k=>'['+k+']\n# name HP AC hit damage XP treasure bonus level die minX minY\n'+Game.formatCreatures(c[k])).join('\n\n')+
      '\n\n[items]\n# id kind amount price shop name (name may contain spaces)\n'+formatItems(c.items)+'\n';
  }
  function parseSettings(text){
    const sections=new Map();let current=null;
    for(const r of textLines(text)){
      const heading=r.text.match(/^\[([A-Za-z]+)\]$/);
      if(heading){const key=heading[1];if(!['settings','features',...creatureKeys,'items'].includes(key)||sections.has(key))throw Error('Unknown or duplicate section at line '+r.line+'.');current=[];sections.set(key,current);}
      else {if(!current)throw Error('Expected a section heading at line '+r.line+'.');current.push(r);}
    }
    const c={version:1,features:{}};
    for(const section of ['settings','features',...creatureKeys,'items'])if(!sections.has(section))throw Error('Missing ['+section+'] section.');
    for(const [section,keys,target] of [['settings',settingKeys,c],['features',Object.keys(defaults.features),c.features]]){
      const seen=new Set();for(const r of sections.get(section)){
        const fields=r.text.split(/\s+/),[key,value]=fields;
        if(fields.length!==2||!keys.includes(key)&&!(section==='settings'&&key==='inquireMarkup')&&!(section==='features'&&key==='difficulties')||seen.has(key))throw Error('Unknown, duplicate or malformed setting at line '+r.line+'.');
        if(section==='features'?!['on','off'].includes(value):! /^-?\d+$/.test(value))throw Error('Invalid value at line '+r.line+'.');
        target[key]=section==='features'?value==='on':Number(value);seen.add(key);
      }
      if(section==='settings'&&seen.has('inquireMarkup')&&(seen.has('inquireMarkupMin')||seen.has('inquireMarkupMax')))throw Error('Use either legacy markup or the new markup range, not both.');
      for(const key of keys)if(!seen.has(key)){
        if(section==='settings'&&['inquireMarkupMin','inquireMarkupMax'].includes(key)&&seen.has('inquireMarkup'))continue;
        if(section==='features'&&['stealthProgression','armorDamageReduction'].includes(key))target[key]=false; // Earlier text exports predate these optional rules.
        else throw Error('Missing setting: '+key+'.');
      }
    }
    for(const key of creatureKeys)c[key]=Game.parseCreatures(sections.get(key).map(r=>r.text).join('\n'));
    c.items=parseItems(sections.get('items').map(r=>r.text).join('\n'));return validate(c);
  }
  const inquirePrice=(price,markup)=>Math.ceil(price*(100+markup)/100);
  const api={defaults,validate,copy,placementCoordinate,fitPlacements,outsideChance,chance,inquirePrice,playerColors,parse:Game.parseCreatures,format:Game.formatCreatures,parseItems,formatItems,parseSettings,formatSettings};g.MythConfig=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
