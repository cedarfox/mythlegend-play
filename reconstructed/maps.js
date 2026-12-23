/* Copyright (c) 2026 Mark Fox / Foxware. See LICENSE.txt.
 * Reconstructed layouts; symbols follow the recovered Map.txt. */
(function(g){
  'use strict';
  function hash(text){let h=2166136261;for(const ch of String(text)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
  function rng(seed){let s=hash(seed);return ()=>{s+=0x6D2B79F5;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};}
  const dirs=[[1,0],[-1,0],[0,1],[0,-1]];
  function noise(seed,x,y,scale){
    const a=Math.floor(x/scale),b=Math.floor(y/scale),sx=x/scale-a,sy=y/scale-b;
    const u=sx*sx*(3-2*sx),v=sy*sy*(3-2*sy);
    const n=(i,j)=>hash(seed+':'+i+','+j)/4294967295;
    return (n(a,b)*(1-u)+n(a+1,b)*u)*(1-v)+(n(a,b+1)*(1-u)+n(a+1,b+1)*u)*v;
  }
  const inside=(m,x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<m.width&&y<m.height;
  function passable(m,x,y){if(!inside(m,x,y))return false;const s=m.tiles[y*m.width+x];return m.type==='world'?!['.','^'].includes(s):!['#','C','L','~','|','B'].includes(s);}
  function component(m,x,y){
    if(!passable(m,x,y))return [];
    const todo=[[x,y]],seen=new Set([y*m.width+x]);
    for(let i=0;i<todo.length;i++){const [a,b]=todo[i];for(const [dx,dy] of dirs){const xx=a+dx,yy=b+dy,k=yy*m.width+xx;if(passable(m,xx,yy)&&!seen.has(k)){seen.add(k);todo.push([xx,yy]);}}}return todo;
  }
  function path(m,start,end){
    const todo=[start],parents=new Map([[start[1]*m.width+start[0],null]]),target=end[1]*m.width+end[0];
    for(let i=0;i<todo.length&&!parents.has(target);i++){const [x,y]=todo[i];for(const [dx,dy] of dirs){const xx=x+dx,yy=y+dy,k=yy*m.width+xx;if(passable(m,xx,yy)&&!parents.has(k)){parents.set(k,y*m.width+x);todo.push([xx,yy]);}}}
    if(!parents.has(target))return [];let k=target;const result=[];while(k!==null){result.push([k%m.width,Math.floor(k/m.width)]);k=parents.get(k);}return result.reverse();
  }
  function connectWalkable(m){
    const first=m.tiles.findIndex((_,i)=>passable(m,i%m.width,Math.floor(i/m.width)));if(first<0)throw Error('No walkable terrain.');
    let joined=component(m,first%m.width,Math.floor(first/m.width));
    while(true){
      const connected=new Set(joined.map(([x,y])=>y*m.width+x));
      if(m.tiles.every((_,i)=>connected.has(i)||!passable(m,i%m.width,Math.floor(i/m.width))))return m;
      const todo=joined.map(([x,y])=>y*m.width+x),parent=new Map(todo.map(i=>[i,null]));let target;
      for(let at=0;at<todo.length&&target===undefined;at++){
        const i=todo[at],x=i%m.width,y=Math.floor(i/m.width);
        for(const [dx,dy] of dirs){
          const xx=x+dx,yy=y+dy,k=yy*m.width+xx;
          if(xx<=0||yy<=0||xx>=m.width-1||yy>=m.height-1||parent.has(k))continue;
          parent.set(k,i);todo.push(k);if(passable(m,xx,yy)){target=k;break;}
        }
      }
      if(target===undefined)throw Error('Cannot connect walkable terrain without crossing the map boundary.');
      for(let i=target;i!==null;i=parent.get(i))if(!passable(m,i%m.width,Math.floor(i/m.width)))m.tiles[i]='#';
      joined=component(m,first%m.width,Math.floor(first/m.width));
    }
  }
  function generate(seed){
    const m={version:1,seed:String(seed),type:'world',width:80,height:64,originX:-40,originY:-32,tiles:[],sites:[]},random=rng(seed);
    for(let y=0;y<m.height;y++)for(let x=0;x<m.width;x++){
      const e=noise(seed+':e',x,y,13)*.72+noise(seed+':e2',x,y,5)*.28;
      const wet=noise(seed+':wet',x,y,10);
      const river=18+Math.sin(y/8)*4+Math.sin(y/19)*7;
      let tile=e<.23?'.':e>.76?'^':wet>.61?'&':wet<.32?'=':wet>.53&&e<.4?'~':' ';
      if(Math.abs(x-river)<.7)tile='.';
      if(x===0||y===0||x===79||y===63)tile='^';m.tiles.push(tile);
    }
    let largest=[],seen=new Set();
    for(let y=1;y<63;y++)for(let x=1;x<79;x++)if(passable(m,x,y)&&!seen.has(y*80+x)){
      const part=component(m,x,y);part.forEach(([a,b])=>seen.add(b*80+a));if(part.length>largest.length)largest=part;
    }
    // A deterministic rescue corridor keeps pathological seeds playable.
    if(largest.length<500){for(let y=6;y<58;y++)for(let x=6;x<74;x++)m.tiles[y*80+x]=' ';largest=component(m,6,6);}
    connectWalkable(m);largest=component(m,...largest[0]);
    const candidates=largest.filter(([x,y])=>x>3&&x<76&&y>3&&y<60);
    for(let i=0;i<7;i++){
      let best=null,score=-1;
      for(let j=0;j<180;j++){const p=candidates[Math.floor(random()*candidates.length)];const dist=m.sites.length?Math.min(...m.sites.map(s=>Math.hypot(s.x-p[0],s.y-p[1]))):random()*20;
        if(dist>score&&!m.sites.some(s=>s.x===p[0]&&s.y===p[1])){score=dist;best=p;}}
      const type=i<3?'city':i<6?'dungeon':'lair',names=['Foxhaven','Gladys Crossing','Northwatch','Whispering Cave','Old Catacombs','Stone Delve','Dragon Fortress'];
      m.sites.push({id:type+'-'+i,type,name:names[i],x:best[0],y:best[1]});
    }
    for(let i=1;i<m.sites.length;i++){
      const a=m.sites[i-1],b=m.sites[i];for(const [x,y] of path(m,[a.x,a.y],[b.x,b.y]))m.tiles[y*80+x]='#';
    }
    for(const s of m.sites)m.tiles[s.y*80+s.x]=s.type==='city'?'C':s.type==='dungeon'?'D':'F';
    return m;
  }
  function city(site){
    const m={type:'city',width:25,height:25,tiles:Array(625).fill(' '),features:{},name:site.name};
    for(let y=0;y<25;y++)for(let x=0;x<25;x++)if(x===0||y===0||x===24||y===24)m.tiles[y*25+x]='#';
    for(let y=4;y<22;y+=6)for(let x=3;x<22;x+=6)for(let dy=0;dy<3;dy++)for(let dx=0;dx<3;dx++)m.tiles[(y+dy)*25+x+dx]='#';
    const stores=[['general','General store',6,8],['blacksmith','Blacksmith',18,8],['magical','Magic shop',6,16],['inn','The Lantern Inn',18,16]];
    for(const [kind,name,x,y] of stores){m.tiles[y*25+x]='^';m.features[x+','+y]={kind,name};}
    m.tiles[25+12]='O';m.features['12,1']={kind:'exit',name:'City gate'};m.entry=[12,2];return m;
  }
  function shop(kind,name){
    const m={type:kind==='inn'?'inn':'shop',width:17,height:17,tiles:Array(289).fill(' '),features:{},name};
    for(let y=0;y<17;y++)for(let x=0;x<17;x++)if(x===0||x===16||y===0||y===16)m.tiles[y*17+x]='#';
    for(let x=4;x<=12;x++)m.tiles[12*17+x]='|';m.tiles[13*17+8]='B';m.tiles[17+8]='O';m.features['8,1']={kind:'exit',name:'Door to city'};
    if(kind!=='inn')for(const x of [5,8,11])m.tiles[9*17+x]='i';m.entry=[8,2];return m;
  }
  function dungeon(seed,site,depth){
    const random=rng(seed+site.id+':'+depth),m={type:'dungeon',name:site.name+' — floor '+depth,width:33,height:33,tiles:Array(1089).fill('#'),features:{},entry:[2,2]};
    const stack=[[1,1]];m.tiles[34]=' ';
    while(stack.length){const [x,y]=stack[stack.length-1],options=dirs.map(([dx,dy])=>[x+dx*2,y+dy*2,dx,dy]).filter(([xx,yy])=>xx>0&&yy>0&&xx<32&&yy<32&&m.tiles[yy*33+xx]==='#');
      if(!options.length){stack.pop();continue;}const [xx,yy,dx,dy]=options[Math.floor(random()*options.length)];m.tiles[(y+dy)*33+x+dx]=' ';m.tiles[yy*33+xx]=' ';stack.push([xx,yy]);}
    // Entrance room and guaranteed routes through otherwise branching passages.
    for(let y=1;y<=3;y++)for(let x=1;x<=3;x++)m.tiles[y*33+x]=' ';
    m.tiles[2*33+1]=depth===1?'O':'<';m.features['1,2']={kind:depth===1?'exit':'up',name:depth===1?'Cave entrance':'Stairs up'};
    const floors=[];for(let y=1;y<32;y++)for(let x=1;x<32;x++)if(m.tiles[y*33+x]===' '&&x+y>10)floors.push([x,y]);
    const far=floors.reduce((a,b)=>a[0]+a[1]>b[0]+b[1]?a:b,[1,1]);
    m.tiles[far[1]*33+far[0]]=depth<3?'>':'$';m.features[far.join(',')]={kind:depth<3?'down':'gold',amount:100*depth,name:depth<3?'Stairs down':'Treasure cache'};
    for(let i=0;i<18;i++){const [x,y]=floors[Math.floor(random()*floors.length)],key=x+','+y;if(m.features[key])continue;
      const kind=['gold','key','rope','trap'][i%4];m.tiles[y*33+x]=kind==='gold'?'$':kind==='trap'?' ':'i';m.features[key]={kind,amount:5+depth*10,name:kind==='trap'?'Hidden trap':kind};}
    // Side-room locked door: optional supplies, never blocking the only stairs route.
    m.tiles[2*33+4]='L';m.features['4,2']={kind:'locked',name:'Locked door'};
    m.tiles[2*33+5]=' ';m.tiles[2*33+6]='$';m.features['6,2']={kind:'gold',amount:25*depth,name:'Locked-room gold'};
    // Optional chasms cannot sever the route to the exit or next floor.
    for(let n=0;n<3;n++){
      const [x,y]=floors[Math.floor(random()*floors.length)],key=x+','+y;
      if(m.features[key])continue;const before=m.tiles[y*33+x];m.tiles[y*33+x]='~';
      if(path(m,m.entry,far).length)m.features[key]={kind:'chasm',name:'Chasm: rope needed'};else m.tiles[y*33+x]=before;
    }
    // Preserve the same maze and feature coordinates for saved worlds, but
    // reserve connected trap-free routes between the entrance and stairs.
    const safe=new Set();
    for(const [key,f] of Object.entries(m.features))if(['exit','up','down'].includes(f.kind)||key===far.join(',')){
      for(const [x,y] of path(m,m.entry,key.split(',').map(Number)))safe.add(x+','+y);
    }
    for(const [key,f] of Object.entries(m.features))if(f.kind==='trap'&&safe.has(key))delete m.features[key];
    return m;
  }
  function validate(m){
    for(const key of ['originX','originY'])if(m?.[key]!==undefined&&(!Number.isSafeInteger(m[key])||Math.abs(m[key])>1000000))throw Error('Invalid map coordinate origin.');
    if(!m||m.version!==1||m.type!=='world'||m.width!==80||m.height!==64||typeof m.seed!=='string'||m.seed.length>80||!Array.isArray(m.tiles)||m.tiles.length!==5120||m.tiles.some(t=>typeof t!=='string'||t.length!==1||!' .^=&~#CDF'.includes(t))||!Array.isArray(m.sites)||m.sites.length!==7)throw Error('Invalid world map.');
    const ids=new Set();for(const s of m.sites){if(!s||!['city','dungeon','lair'].includes(s.type)||typeof s.id!=='string'||ids.has(s.id)||typeof s.name!=='string'||s.name.length>80||!inside(m,s.x,s.y)||!passable(m,s.x,s.y))throw Error('Invalid map entrance.');ids.add(s.id);}
    const reachable=new Set(component(m,m.sites[0].x,m.sites[0].y).map(([x,y])=>y*m.width+x));
    if(m.sites.some(s=>!reachable.has(s.y*m.width+s.x)))throw Error('Disconnected map entrances.');return m;
  }
  const api={hash,rng,generate,city,shop,dungeon,passable,component,path,validate,inside,connectWalkable};g.MythMaps=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
