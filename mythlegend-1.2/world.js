/* MythLegend 1.2 1.2001. Copyright (c) 2026 Mark Fox / Foxware.
 * Original game copyright (c) 1989, 1990 Mark Fox / Foxware. See LICENSE.txt.
 * Pure shared-world actions: persistence/locking belong to the browser adapter. */
(function(g){
  'use strict';
  const node=typeof module!=='undefined',Base=node?require('./classic/engine.js'):g.MythGame;
  const M=node?require('./maps.js'):g.MythMaps,C=node?require('./config.js'):g.MythConfig;
  const R=node?require('./character-rating.js'):g.MythRating;
  const clone=C.copy,pretty=s=>s.replaceAll('_',' '),directions={'1':[-1,-1],'2':[0,-1],'3':[1,-1],'4':[-1,0],'6':[1,0],'7':[-1,1],'8':[0,1],'9':[1,1]};
  const isLiving=a=>Boolean(a.game?.p?.HP>0&&!a.game.won&&!['roll','ended'].includes(a.game.mode));
  class World {
    static get maxLiving(){return 100;}
    static randomSeed(){const values=new Uint32Array(3);if(globalThis.crypto?.getRandomValues)globalThis.crypto.getRandomValues(values);else for(let i=0;i<3;i++)values[i]=Math.floor(Math.random()*4294967296);return 'World-'+Array.from(values,v=>v.toString(16).padStart(8,'0')).join('');}
    static ruleSnapshot(config){return clone(config.features);}
    static validRuleProfile(profile){const features=v=>v===null||v&&typeof v==='object'&&!Array.isArray(v)&&Object.values(v).every(value=>typeof value==='boolean');return Boolean(profile&&features(profile.initial)&&Array.isArray(profile.changes)&&profile.changes.length<=100&&profile.changes.every(c=>Number.isSafeInteger(c.turn)&&c.turn>=0&&features(c.features)));}
    constructor(data,random=Math.random,options={}){
      this.random=random;this.online=new Set();
      const seed=data?null:options.seed||World.randomSeed();
      this.s=data?World.validate(data):{format:'foxware.mythlegend.12',version:2,sessionEpoch:World.randomSeed(),colorRevision:1,realmRevision:1,catalogRevision:1,strengthRevision:1,foodRevision:2,revision:0,seed,config:clone(C.defaults),map:M.generate(seed,options.mapSize),players:[],changes:{},fights:[],nextId:1,notice:'Welcome to the Foxes Den.',custom:false};
      this.s.config=C.validate(this.s.config);if(!data)Object.assign(this.s.config,M.startingBounds(this.s.map));
      if(this.s.placementRevision===undefined){C.fitPlacements(this.s.config,this.s.map);this.s.placementRevision=1;}
      if(options.manageSetup&&!this.s.setup)this.s.setup={complete:Boolean(data),locked:Boolean(data),id:World.randomSeed(),name:'The Foxes Den BBS',operator:'Mark Fox',createdAt:new Date().toISOString()};
      if(this.s.setup)this.s.version=3;
      this.s.sessionEpoch=this.s.sessionEpoch||'legacy-01';
      if(this.s.terrainRevision===undefined){M.connectWalkable(this.s.map);this.s.terrainRevision=1;}
      if(this.s.startAreaRevision===undefined){
        const c=this.s.config;
        if(c.startMinX===-30&&c.startMaxX===30&&c.startMinY===-30&&c.startMaxY===30){
          const safer={...c,startMaxX:10,startMaxY:10};
          if(this.spawnCandidates(this.s.map,safer).length){c.startMaxX=10;c.startMaxY=10;}
        }
        this.s.startAreaRevision=1;
      }
      if(!data&&!this.spawnCandidates().length){const generated=this.generateMap(options.seed);this.s.seed=generated.seed;this.s.map=generated.map;}
      if(this.s.realmRevision===undefined){
        const changes={};let migrated=false;
        for(const [key,tile] of Object.entries(this.s.changes)){
          const unified=key.replace(/^(Easy|Moderate)\|/,'Original|'),old=changes[unified];
          changes[unified]=old==='O'||tile==='O'?'O':old==='T'||tile==='T'?'T':tile;
        }
        this.s.changes=changes;
        for(const a of this.s.players)if(a.game){
          const s=a.game,p=s.p;
          if(s.awaitDifficulty){const fresh=new Adventurer(this,a.id,null,this.random);fresh.s.chosenDifficulty='Original';fresh.create();a.game=fresh.snapshot();a.mail=[];continue;}
          s.chosenDifficulty='Original';
          if(p&&p.HP>0&&!s.won&&p.difficulty!=='Original'){
            if(s.mode!=='roll'){p.previousDifficulty=p.previousDifficulty||p.difficulty;migrated=true;}
            p.difficulty='Original';
          }
        }
        if(migrated){this.s.custom=true;for(const a of this.s.players)if(a.game?.p)a.game.p.custom=true;}
        this.s.realmRevision=1;
      }
      if(this.s.catalogRevision===undefined){
        const potion=C.defaults.items.find(i=>i.id==='stealth-potion');
        if(!this.s.config.items.some(i=>i.id===potion.id)&&this.s.config.items.length<200){
          this.s.config.items.push(clone(potion));
          if(this.s.players.some(a=>a.game?.p)){this.s.custom=true;for(const a of this.s.players)if(a.game?.p)a.game.p.custom=true;}
        }
        this.s.catalogRevision=1;
      }
      if(this.s.strengthRevision===undefined){
        const potion=C.defaults.items.find(i=>i.id==='strength-potion');
        if(!this.s.config.items.some(i=>i.id===potion.id)&&this.s.config.items.length<200){
          this.s.config.items.push(clone(potion));
          for(const a of this.s.players)if(a.game?.market==='inquire'){a.game.market=null;delete a.game.inquireOffer;for(const key of ['tradeMode','tradePage','tradeItem','tradePrice'])delete a.game[key];}
        }
        this.s.strengthRevision=1;
      }
      if(this.s.foodRevision===undefined){
        const item=this.s.config.items.find(i=>i.id==='food');
        if(item&&item.name==='Five days of food'&&item.kind==='food'&&item.amount===5&&item.price===10&&item.shop==='general'){
          Object.assign(item,clone(C.defaults.items.find(i=>i.id==='food')));
          for(const a of this.s.players)if(a.game?.market==='inquire'){a.game.market=null;delete a.game.inquireOffer;delete a.game.tradeMode;delete a.game.tradePage;delete a.game.tradeItem;}
        }
        this.s.foodRevision=1;
      }
      if(this.s.foodRevision!==2){
        for(const a of this.s.players)for(const q of a.game?.inquireOffer||[]){const item=this.s.config.items.find(i=>i.id===q.id);if(item?.kind==='food')q.price=item.price;}
        this.s.foodRevision=2;
      }
      for(const a of this.s.players)if(a.game?.p){
        const p=a.game.p;p.characterId=p.characterId||'legacy-'+a.id+'-'+a.history.length;
        if(a.game.market==='inquire'&&!a.game.inquireOffer)a.game.market=null;
        a.mail=p.HP>0&&!a.game.won?a.mail.filter(m=>!m.toCharacterId||m.toCharacterId===p.characterId).slice(-1).map((m,i)=>({...m,id:m.id||'legacy-mail-'+a.id+'-'+i,toCharacterId:p.characterId})):[];
      }
      if(this.s.colorRevision===undefined){
        const used=new Set();for(const a of this.s.players)if(isLiving(a)){
          const p=a.game.p,choice=C.playerColors.find(c=>c.color===p.mapColor&&!used.has(c.color))||C.playerColors.find(c=>!used.has(c.color));
          if(!choice)throw Error('No free character colors remain.');p.mapColor=choice.color;used.add(choice.color);
        }this.s.colorRevision=1;
      }
    }
    static validate(s){
      if(s?.format==='foxware.mythlegend.reconstructed')throw Error('Reconstructed world backups cannot be imported into MythLegend 1.2. Create a new 1.2 world or restore a 1.2 backup.');
      if(!s||s.format!=='foxware.mythlegend.12'||![1,2,3].includes(s.version)||s.version===3&&!s.setup||!Number.isSafeInteger(s.revision)||s.revision<0||!Array.isArray(s.players)||!s.changes||typeof s.changes!=='object'||Array.isArray(s.changes)||!Array.isArray(s.fights)||s.fights.length>50||!Number.isSafeInteger(s.nextId)||s.nextId<1||typeof s.notice!=='string'||s.notice.length>200||typeof s.custom!=='boolean')throw Error('Not a MythLegend 1.2 world backup.');
      if(s.colorRevision!==undefined&&s.colorRevision!==1)throw Error('Invalid color reservation revision.');
      if(s.setup&&(!s.setup.id||typeof s.setup.id!=='string'||s.setup.id.length>100||typeof s.setup.complete!=='boolean'||s.setup.locked!==s.setup.complete||typeof s.setup.name!=='string'||!s.setup.name.trim()||s.setup.name.length>60||typeof s.setup.operator!=='string'||!s.setup.operator.trim()||s.setup.operator.length>60||typeof s.setup.createdAt!=='string'))throw Error('Invalid world setup.');
      if(s.setup&&!s.setup.complete&&s.players.length)throw Error('Uncreated worlds cannot contain player accounts.');
      if(s.terrainRevision!==undefined&&s.terrainRevision!==1||s.startAreaRevision!==undefined&&s.startAreaRevision!==1)throw Error('Invalid map or starting-area revision.');
      if(s.sessionEpoch!==undefined&&(typeof s.sessionEpoch!=='string'||!/^[A-Za-z0-9_-]{1,100}$/.test(s.sessionEpoch)))throw Error('Invalid world session epoch.');
      if(s.catalogRevision!==undefined&&s.catalogRevision!==1)throw Error('Invalid catalog revision.');
      if(s.strengthRevision!==undefined&&s.strengthRevision!==1)throw Error('Invalid Strength potion revision.');
      if(s.placementRevision!==undefined&&s.placementRevision!==1)throw Error('Invalid placement revision.');
      if(s.foodRevision!==undefined&&![1,2].includes(s.foodRevision))throw Error('Invalid food revision.');
      if(s.realmRevision!==undefined&&s.realmRevision!==1)throw Error('Invalid world migration revision.');
      C.validate(s.config);M.validate(s.map);const ids=new Set(),logins=new Set();
      for(const a of s.players){
        if(!a||typeof a.id!=='string'||ids.has(a.id)||typeof a.login!=='string'||!/^[a-z0-9_-]{1,24}$/.test(a.login)||logins.has(a.login)||typeof a.hash!=='string'||!/^[a-f0-9]{64}$/.test(a.hash)||typeof a.salt!=='string'||!/^[a-f0-9]{32}$/.test(a.salt)||!Array.isArray(a.history)||a.history.length>1000||!Array.isArray(a.mail)||a.mail.length>500)throw Error('Invalid player record.');
        ids.add(a.id);logins.add(a.login);if(a.game){Base.validate(a.game);World.validateCharacter(a.game,s);}
        for(const r of a.history)if(!r||typeof r.name!=='string'||typeof r.outcome!=='string'||!Number.isFinite(r.turns)||!Number.isFinite(r.xp)||r.startingStats&&!R.valid(r.startingStats)||r.finalStats&&!R.validFinal(r.finalStats)||r.ruleProfile&&!World.validRuleProfile(r.ruleProfile))throw Error('Invalid character history.');
        for(const r of a.mail)if(!r||typeof r.from!=='string'||typeof r.text!=='string'||r.text.length>600)throw Error('Invalid message.');
      }
      const used=new Set();for(const f of s.fights){if(!f||typeof f.id!=='string'||!ids.has(f.a)||!ids.has(f.b)||f.a===f.b||![f.a,f.b].includes(f.turn)||used.has(f.a)||used.has(f.b)||!Number.isInteger(f.round)||f.round<0)throw Error('Invalid shared combat.');used.add(f.a);used.add(f.b);}
      const living=s.players.filter(isLiving);if(living.length>World.maxLiving)throw Error('This world permits at most 100 living characters.');
      if(s.colorRevision===1){const colors=new Set();for(const a of living){const color=a.game.p.mapColor;if(!color||colors.has(color))throw Error('Living characters must reserve distinct map colors.');colors.add(color);}}
      for(const [key,tile] of Object.entries(s.changes))if(key.length>160||![' ','O','T','!'].includes(tile))throw Error('Invalid persistent map change.');
      const validated=clone(s);validated.version=s.setup?3:2;validated.config=C.validate(s.config);return validated;
    }
    static validateCharacter(s,world){
      if(!s.p)return;const p=s.p,l=s.loc;
      if(s.enemy?.startingHP!==undefined&&(!Number.isFinite(s.enemy.startingHP)||s.enemy.startingHP<0||s.enemy.startingHP>1e15))throw Error('Invalid starting monster HP.');
      if(p.startingStats!==undefined&&!R.valid(p.startingStats))throw Error('Invalid starting character statistics.');
      if(p.ruleProfile!==undefined&&!World.validRuleProfile(p.ruleProfile))throw Error('Invalid character rule record.');
      for(const key of ['battleDisplay','resultDisplay'])if(s[key]!==undefined&&(!Array.isArray(s[key])||s[key].length>20||s[key].some(line=>typeof line!=='string'||line.length>10000)))throw Error('Invalid battle display.');
      if(p.mapColor!==undefined&&!C.playerColors.some(c=>c.color===p.mapColor))throw Error('Invalid character map color.');
      if(s.tradeMode!==undefined&&!['menu','buy','inquire','sell','confirmBuy','confirmSell'].includes(s.tradeMode)||s.tradePage!==undefined&&(!Number.isSafeInteger(s.tradePage)||s.tradePage<0)||s.tradeItem!==undefined&&typeof s.tradeItem!=='string')throw Error('Invalid trade menu.');
      if(s.tradeMode!==undefined&&!s.market||['confirmBuy','confirmSell'].includes(s.tradeMode)&&!world.config.items.some(i=>i.id===s.tradeItem))throw Error('Invalid trade selection.');
      if(s.statPotionPrices!==undefined){
        if(l?.type!=='shop'||l.kind!=='magical'||!s.statPotionPrices||typeof s.statPotionPrices!=='object'||Array.isArray(s.statPotionPrices))throw Error('Invalid potion prices.');
        for(const [id,price] of Object.entries(s.statPotionPrices)){const item=world.config.items.find(i=>i.id===id),base=Math.max(500,item?.price||0);if(!item||!['strength','stealth'].includes(item.kind)||!Number.isSafeInteger(price)||price<base||price>base+200)throw Error('Invalid potion price.');}
      }
      if(s.innConfirm!==undefined&&typeof s.innConfirm!=='boolean'||s.innConfirm&&(l?.type!=='inn'||!Number.isSafeInteger(s.innQuote)||s.innQuote<0))throw Error('Invalid inn confirmation.');
      if(p.previousDifficulty!==undefined&&!['Easy','Moderate'].includes(p.previousDifficulty))throw Error('Invalid previous difficulty.');
      if(world.realmRevision===1&&p.HP>0&&!s.won&&p.difficulty!=='Original')throw Error('Living characters must use the shared Original world.');
      if(s.inquireOffer){
        const c=C.validate(world.config),ids=new Set();
        if(s.market!=='inquire'||!Array.isArray(s.inquireOffer)||s.inquireOffer.length!==c.items.length)throw Error('Invalid Inquire offer.');
        for(const quote of s.inquireOffer){const item=c.items.find(i=>i.id===quote.id);
          if(!item||ids.has(quote.id)||quote.basePrice!==item.price||!Number.isInteger(quote.markup)||quote.markup<(['strength','stealth'].includes(item.kind)?Math.min(10,c.inquireMarkupMin):c.inquireMarkupMin)||quote.markup>(['strength','stealth'].includes(item.kind)?Math.max(50,c.inquireMarkupMax):c.inquireMarkupMax)||quote.price!==(item.kind==='food'&&world.foodRevision===2?item.price:C.inquirePrice(['strength','stealth'].includes(item.kind)?Math.max(500,item.price):item.price,quote.markup)))throw Error('Invalid Inquire price.');ids.add(quote.id);
        }
      }
      if(!['Easy','Moderate','Original'].includes(p.difficulty)||!Number.isSafeInteger(p.totalTurns)||p.totalTurns<0||!Number.isSafeInteger(p.combatRounds)||p.combatRounds<0||typeof p.custom!=='boolean'||!Number.isInteger(p.keys)||p.keys<0||!Number.isInteger(p.ropes)||p.ropes<0||!Number.isInteger(p.armorBonus)||p.armorBonus<0||!Number.isInteger(p.fleeShield)||p.fleeShield<0||!l||typeof l.area!=='string'||!['world','city','dungeon','shop','inn'].includes(l.type)||!Number.isInteger(l.x)||!Number.isInteger(l.y)||Math.abs(l.x)>Math.max(200,world.map.width)||Math.abs(l.y)>Math.max(200,world.map.height)||!Array.isArray(s.returns)||s.returns.length>5)throw Error('Invalid reconstructed character.');
      if(l.type!=='world'&&!world.map.sites.some(x=>x.id===l.site))throw Error('Missing interior entrance.');
      if(l.type==='dungeon'&&(!Number.isInteger(l.depth)||l.depth<1||l.depth>3))throw Error('Invalid dungeon floor.');
      if(s.paidInn!==null&&typeof s.paidInn!=='string')throw Error('Invalid inn stay.');
    }
    snapshot(){return clone(this.s);}
    account(id){const a=this.s.players.find(p=>p.id===id);if(!a)throw Error('Player not found.');return a;}
    register(login,salt,hash){
      if(this.s.setup&&!this.s.setup.complete)throw Error('Create this world before registering players.');
      login=String(login).trim().toLowerCase();if(!/^[a-z0-9_-]{1,24}$/.test(login))throw Error('Use 1–24 letters, numbers, _ or - for login.');
      if(this.s.players.some(p=>p.login===login))throw Error('That login already exists.');
      if(!/^[a-f0-9]{32}$/.test(salt)||!/^[a-f0-9]{64}$/.test(hash))throw Error('Invalid local password record.');
      const id='player-'+this.s.nextId++;this.s.players.push({id,login,salt,hash,history:[],mail:[],game:null});return id;
    }
    game(id){const a=this.account(id);return new Adventurer(this,id,a.game,this.random);}
    resumeSession(id){
      const state=this.account(id).game;if(!state)return;
      delete state.logout;
      state.log=[];delete state.resultDisplay;delete state.battleDisplay;delete state.pvpDisplay;
      if(state.p?.HP>0&&state.p.moves<1){state.p.moves=this.s.config.moves;state.log.push('New session: '+this.s.config.moves+' turns.');}
    }
    store(game){
      const a=this.account(game.id);a.game=game.snapshot();
      if(a.game.p?.HP<1)this.history(game.id,a.game.deathCause||'Died');
      else if(a.game.won)this.history(game.id,'Retired after defeating the dragon');
      if(a.game.recorded)game.s.recorded=true;
    }
    createCharacter(id,name,race,cl,difficulty){
      const a=this.account(id);if(a.game?.p&&a.game.p.HP>0&&!a.game.won)throw Error('Your living character must finish its adventure first.');
      if(difficulty!==undefined&&difficulty!=='Original')throw Error('All characters use the shared Original-rules world.');
      if(!/^[A-Za-z0-9 _'-]{1,24}$/.test(name))throw Error('Use 1–24 simple characters for the character name.');
      if(this.s.players.some(v=>v.id!==id&&v.game?.p?.HP>0&&v.game.p.Name.toLowerCase()===name.toLowerCase()))throw Error('A living character already has that name.');
      const game=new Adventurer(this,id,null,this.random);game.s.chosenDifficulty='Original';
      for(const key of ['N',name,String(race),String(cl)])game.input(key);
      if(game.s.mode!=='roll')throw Error('Choose a valid race and class.');this.store(game);return game;
    }
    prepareCreation(id){
      return this.beginCreation(id,'Original');
    }
    beginCreation(id,difficulty){
      const a=this.account(id);if(a.game?.p?.HP>0&&!a.game.won)throw Error('Your living character already exists.');
      if(difficulty!==undefined&&difficulty!=='Original')throw Error('All characters use the shared Original-rules world.');
      const game=new Adventurer(this,id,null,this.random);game.s.chosenDifficulty='Original';game.create();a.mail=[];this.store(game);
    }
    setCharacterColor(id,color){
      const a=this.account(id),p=a.game?.p;if(!p||p.HP<1||a.game.won||a.game.mode==='ended'||!C.playerColors.some(c=>c.color===color))throw Error('Choose a valid character map color.');
      const owner=this.reservedColors(id).get(color);if(owner)throw Error('That color is already reserved by '+owner+'.');p.mapColor=color;
    }
    livingCount(exceptId){return this.s.players.filter(a=>a.id!==exceptId&&isLiving(a)).length;}
    reservedColors(exceptId){return new Map(this.s.players.filter(a=>a.id!==exceptId&&isLiving(a)).map(a=>[a.game.p.mapColor,a.game.p.Name]));}
    freeColor(id,preferred){
      const taken=this.reservedColors(id),choice=C.playerColors.find(c=>c.color===preferred&&!taken.has(c.color))||C.playerColors.find(c=>!taken.has(c.color));
      if(!choice)throw Error('No free character colors remain.');return choice.color;
    }
    configure(config){
      if(this.s.setup?.locked)throw Error('The settings are locked for this world. A complete reset starts setup again.');
      const c=C.validate(config);if(!this.spawnCandidates(this.s.map,c).length)throw Error('Those starting bounds contain no connected passable terrain in this world.');
      const changed=JSON.stringify(c)!==JSON.stringify(this.s.config);if(changed&&this.s.players.some(a=>a.game?.p)){
        this.s.custom=true;for(const a of this.s.players)if(a.game?.p){a.game.p.custom=true;if(isLiving(a)){const profile=a.game.p.ruleProfile||(a.game.p.ruleProfile={initial:null,changes:[]});profile.changes.push({turn:a.game.p.totalTurns,features:World.ruleSnapshot(c)});profile.changes=profile.changes.slice(-100);}}
      }if(changed)for(const a of this.s.players){if(a.game)delete a.game.statPotionPrices;}if(changed)for(const a of this.s.players)if(a.game?.market){if(a.game.market==='inquire'){a.game.market=null;delete a.game.inquireOffer;delete a.game.tradeMode;delete a.game.tradePage;}else {a.game.tradeMode='menu';a.game.tradePage=0;}delete a.game.tradeItem;}
      this.s.config=c;
    }
    regenerate(seed){
      if(this.s.players.some(a=>a.game?.p&&a.game.p.HP>0&&!a.game.won))throw Error('Generate a world before creating living characters.');
      const generated=this.generateMap(seed);this.clearCharacters();this.s.seed=generated.seed;this.s.map=generated.map;this.s.changes={};
    }
    configForMap(config,size){
      const c=C.validate(config),d=M.dimensions(size),geometry=typeof size==='object'?size:{...d,originX:-d.width/2,originY:-d.height/2},previous=M.startingBounds(this.s.map),legacy={startMinX:-30,startMaxX:10,startMinY:-30,startMaxY:10};
      if(Object.keys(previous).every(k=>c[k]===previous[k])||Object.keys(legacy).every(k=>c[k]===legacy[k]))Object.assign(c,M.startingBounds(geometry));
      return C.fitPlacements(c,geometry,this.s.map);
    }
    generateMap(seed,config=this.s.config,size=this.s.map,options={}){
      if(seed!==undefined&&(typeof seed!=='string'||seed.length>80))throw Error('Use a world seed of 1–80 characters.');
      const defaults=M.dimensions(size),sameSize=this.s.map.width===defaults.width&&this.s.map.height===defaults.height,cityCount=options.cityCount??(sameSize?this.s.map.sites.filter(s=>s.type==='city').length:defaults.cityCount),dungeonCount=options.dungeonCount??(sameSize?this.s.map.sites.filter(s=>s.type==='dungeon').length:defaults.dungeonCount);
      if(options.sameMap)return {seed:this.s.seed,map:clone(this.s.map)};
      const explicit=Boolean(seed?.trim());for(let i=0;i<(explicit?1:20);i++){
        const chosen=explicit?seed.trim():World.randomSeed(),map=M.generate(chosen,size,{cityCount,dungeonCount});if(this.spawnCandidates(map,config).length)return {seed:chosen,map};
      }throw Error('No connected starting terrain was generated inside the bounds. Choose another seed or starting bounds.');
    }
    clearCharacters(){
      for(const a of this.s.players){if(isLiving(a))this.history(a.id,'World reset');a.game=null;a.mail=[];}this.s.fights=[];
    }
    completeSetup(config,details={}){
      if(!this.s.setup||this.s.setup.complete||this.s.players.length)throw Error('This world has already been created.');
      const name=String(details.name||'').trim(),operator=String(details.operator||'').trim();
      if(!name||name.length>60||!operator||operator.length>60)throw Error('World and operator names need 1–60 characters.');
      const size=details.mapSize||this.s.map,c=this.configForMap(config,size),generated=this.generateMap(details.seed,c,size,details);
      this.s.config=c;this.s.seed=generated.seed;this.s.map=generated.map;this.s.setup={...this.s.setup,name,operator,complete:true,locked:true,createdAt:new Date().toISOString()};
    }
    adminReset(action,options={},expected={}){
      if(expected.revision!==undefined&&expected.revision!==this.s.revision||expected.epoch!==undefined&&expected.epoch!==this.s.sessionEpoch)throw Error('The world changed. Review and confirm the reset again.');
      if(action==='complete'){
        if(!options.backupConfirmed)throw Error('Back up this world before confirming a complete reset.');
        const fresh=new World(null,this.random,{manageSetup:true});fresh.s.nextId=this.s.nextId;fresh.s.revision=this.s.revision;this.s=fresh.s;return;
      }
      if(action==='characters'){this.clearCharacters();return;}
      if(action==='accounts'){this.s.players=[];this.s.fights=[];this.s.sessionEpoch=World.randomSeed();return;}
      if(action==='settings'){if(this.s.fights.length)throw Error('Finish player fights before restoring default settings.');this.configure(clone(C.defaults));return;}
      if(action==='rebuild'){
        if(this.s.players.some(a=>a.game?.p?.HP>0&&!a.game.won)&&!options.clearCharacters)throw Error('Confirm clearing characters before rebuilding their world.');
        const size=options.mapSize||this.s.map,c=this.configForMap(this.s.config,size),generated=this.generateMap(options.seed,c,size,options);this.clearCharacters();this.s.config=c;this.s.seed=generated.seed;this.s.map=generated.map;this.s.changes={};return;
      }throw Error('Unknown world reset action.');
    }
    restoreSnapshot(data){
      const restored=new World(data,this.random,{manageSetup:Boolean(this.s.setup)}).snapshot();restored.sessionEpoch=World.randomSeed();restored.revision=this.s.revision;restored.nextId=Math.max(restored.nextId,this.s.nextId);this.s=restored;
    }
    regionMap(loc){
      if(loc.type==='world')return this.s.map;
      const site=this.s.map.sites.find(s=>s.id===loc.site);if(!site)throw Error('Unknown map.');
      if(loc.type==='city')return M.city(site);
      if(loc.type==='dungeon')return M.dungeon(this.s.seed,site,loc.depth);
      return M.shop(loc.kind,loc.name);
    }
    map(game){
      const loc=game.s.loc,m=clone(this.regionMap(loc));for(let y=0;y<m.height;y++)for(let x=0;x<m.width;x++){
        const change=this.s.changes[this.key(game,x,y)];if(change!==undefined)m.tiles[y*m.width+x]=change;
      }return m;
    }
    key(game,x,y){return 'Original|'+game.s.loc.area+'|'+x+','+y;}
    tile(game,x,y){const m=this.map(game);return M.inside(m,x,y)?m.tiles[y*m.width+x]:m.type==='world'?'^':'#';}
    sector(x,y,map=this.s.map){return [x+(map.originX??0),y+(map.originY??0)];}
    spawnCandidates(map=this.s.map,c=this.s.config){
      const city=map.sites.find(s=>s.type==='city');return M.component(map,city.x,city.y).filter(([x,y])=>{const [sx,sy]=this.sector(x,y,map);return map.tiles[y*map.width+x]!=='F'&&sx>=c.startMinX&&sx<=c.startMaxX&&sy>=c.startMinY&&sy<=c.startMaxY;});
    }
    spawn(){const cells=this.spawnCandidates();if(!cells.length)throw Error('No reachable starting terrain inside the configured bounds.');return cells[Math.floor(this.random()*cells.length)];}
    nearby(id){
      const a=this.account(id),s=a.game;if(!s?.p||s.p.HP<1)return [];
      return this.s.players.filter(b=>b.id!==id&&b.game?.p?.HP>0&&!b.game.won&&b.game.mode!=='roll'&&b.game.loc.area===s.loc.area&&Math.max(Math.abs(b.game.loc.x-s.loc.x),Math.abs(b.game.loc.y-s.loc.y))<=1);
    }
    message(from,to,text,expectedCharacterId){
      if(!this.s.config.features.messaging)throw Error('Nearby messages are disabled.');if(!this.nearby(from).some(a=>a.id===to))throw Error('The recipient must be within one square on the same map.');
      text=String(text).trim();if(!text||text.length>600||text.split('\n').length>10||text.split('\n').some(line=>line.length>60))throw Error('Use up to ten lines, at most 60 characters per line, as in the original mail editor.');const sender=this.account(from).game.p;
      const recipient=this.account(to);if(expectedCharacterId&&recipient.game.p.characterId!==expectedCharacterId)throw Error('That character has ended its adventure. Select the current nearby character again.');recipient.mail=[{id:'mail-'+this.s.nextId++,from:sender.Name,fromId:from,fromCharacterId:sender.characterId,toCharacterId:recipient.game.p.characterId,text,turn:sender.totalTurns,read:false}];
    }
    rename(id,name){
      const a=this.account(id);name=String(name).trim().toUpperCase();
      if(!a.game?.p||!['main','roll'].includes(a.game.mode)||this.fightFor(id))throw Error('Finish your current action first.');
      if(!/^[A-Z0-9 _'-]{1,24}$/.test(name))throw Error('Use 1–24 letters, numbers, spaces, apostrophes or hyphens.');
      if(this.s.players.some(p=>p.id!==id&&p.game?.p?.HP>0&&!p.game.won&&p.game.p.Name===name))throw Error('That living character name is in use.');a.game.p.Name=name;
    }
    fightFor(id){return this.s.fights.find(f=>f.a===id||f.b===id);}
    protected(id){const s=this.account(id).game;return Boolean(this.s.config.features.inns&&this.s.config.features.innProtection&&s?.loc.type==='inn'&&s.paidInn===s.loc.area);}
    attack(a,b){
      if(!this.s.config.features.pvp)throw Error('Player attacks are disabled in World settings.');
      if(!this.nearby(a).some(v=>v.id===b))throw Error('Target must be within one square on the same map.');
      const ga=this.game(a),gb=this.game(b);
      if(this.fightFor(a)||this.fightFor(b)||ga.s.mode!=='main'||gb.s.mode!=='main'||this.protected(a)||this.protected(b)||ga.s.p.fleeShield||gb.s.p.fleeShield)throw Error('A character is protected, recovering after escape, or already occupied.');
      if(ga.s.p.moves<1)throw Error('No turns remain in this session.');
      ga.accountTurn(false);this.store(ga);if(ga.s.p.HP<1){this.history(a,'Died of hunger');return null;}
      const f={id:'fight-'+this.s.nextId++,a,b,turn:a,round:0};this.s.fights.push(f);
      ga.s.log=[];gb.s.log=[];
      for(const game of [ga,gb]){game.s.pvpDisplay={self:[],other:[]};game.s.battleDisplay=[];delete game.s.resultDisplay;}
      ga.say('You challenge '+gb.s.p.Name+'.');gb.say(ga.s.p.Name+' attacks you!');this.store(ga);this.store(gb);return f;
    }
    history(id,outcome){
      const a=this.account(id),p=a.game?.p;if(!p||a.game.recorded)return;
      const finalStats=Object.fromEntries([...R.attributes,'HP','MAXHP','AC','Race','Class1'].map(k=>[k,p[k]]));if(p.mapColor)finalStats.mapColor=p.mapColor;
      a.history.push({name:p.Name,level:p.Lev1,xp:p.Exp1,turns:p.totalTurns,combatRounds:p.combatRounds,difficulty:p.difficulty,previousDifficulty:p.previousDifficulty||null,custom:p.custom,outcome,startingStats:p.startingStats?clone(p.startingStats):null,finalStats,ruleProfile:p.ruleProfile?clone(p.ruleProfile):null});a.history=a.history.slice(-1000);a.game.recorded=true;a.mail=[];
    }
    guild(){return this.s.players.filter(a=>a.game?.p?.HP>0&&!a.game.won&&a.game.mode!=='roll').map(a=>({name:a.game.p.Name,username:a.login,level:a.game.p.Lev1,xp:a.game.p.Exp1,turns:a.game.p.totalTurns,difficulty:a.game.p.difficulty,custom:a.game.p.custom,startingStats:a.game.p.startingStats?clone(a.game.p.startingStats):null,currentStats:clone(a.game.p)})).sort((a,b)=>b.xp-a.xp);}
    input(id,raw){
      const f=this.fightFor(id);if(f)return this.pvpAction(id,String(raw).trim().toUpperCase());
      const game=this.game(id);
      const entering=game.s.mode==='roll'&&String(raw).trim().toUpperCase()==='Y';
      if(entering){
        if(this.livingCount(id)>=World.maxLiving)throw Error('This world already has 100 living characters. A death or retirement must free a slot.');
        if(!game.s.p.mapColor)game.s.p.mapColor=this.freeColor(id);
        const owner=this.reservedColors(id).get(game.s.p.mapColor);if(owner)throw Error('That color is now reserved by '+owner+'. Choose another color before entering.');
        if(!game.s.p.ruleProfile)game.s.p.ruleProfile={initial:World.ruleSnapshot(this.s.config),changes:[]};
      }
      if(entering&&!game.s.p.startingStats)game.s.p.startingStats=R.capture(game.s.p);
      const wasBattle=Boolean(game.s.enemy);game.actionMessages=[];
      game.input(raw);if(entering&&game.s.mode==='main')game.say('Monsters generally grow tougher to the north; beasts grow tougher to the east.');
      if(game.s.enemy){if(wasBattle&&game.actionMessages.length)game.s.battleDisplay=game.actionMessages.filter(line=>!/hungry.*need food/i.test(line));else if(!wasBattle)game.s.battleDisplay=[];}
      else if(wasBattle){const lines=game.actionMessages.filter(line=>!/hungry.*need food/i.test(line));const victory=lines.findIndex(line=>/You have slain|You have won|You got away|You escaped/.test(line));game.s.resultDisplay=lines.slice(victory<0?0:victory);}
      this.store(game);if(game.s.p?.HP<1)this.history(id,'Died');if(game.s.won)this.history(id,'Retired after defeating the dragon');
    }
    pvpAction(id,key){
      const f=this.fightFor(id);if(!f)throw Error('No player fight.');
      if(f.turn!==id){if(!this.online.has(f.turn)){this.autoAction(f);return;}throw Error('Wait for the other player’s combat turn.');}
      this.resolvePvp(f,id,key);
      // Only offline combatants are automated. Online opponents take their own turn.
      for(let n=0;n<2&&this.s.fights.includes(f)&&!this.online.has(f.turn);n++)this.autoAction(f);
    }
    autoAction(f){
      const game=this.game(f.turn),p=game.s.p;
      const key=p.HP<=p.MAXHP/3?'2':p.potion&&p.HP<p.MAXHP*.6?'5':game.magicKind()==='cleric'&&p.HP<p.MAXHP*.6&&p.MPoints>=5&&p.MANA>0?'H':game.magicKind()==='mage'&&p.MPoints>=5&&p.MANA>=40?'T':'1';this.resolvePvp(f,f.turn,key);
    }
    resolvePvp(f,id,key){
      const other=id===f.a?f.b:f.a,a=this.game(id),b=this.game(other),p=a.s.p,q=b.s.p;
      a.actionMessages=[];b.actionMessages=[];
      if(!['1','2','4','5','T','S','H','C'].includes(key))throw Error('Choose attack, flee, potion, wand or an available battle spell.');
      if(key==='2'){
        if(a.r(0,6)<3){p.combatRounds++;a.say('You escaped the player attack.');b.say(p.Name+' escaped.');this.pvpDisplay(a,b,true);this.store(a);this.store(b);this.endFight(f);this.relocateAndRest(id);return;}
        a.say('You failed to escape.');
      } else if(key==='5'){
        if(p.potion<1)throw Error('No healing potion.');p.potion--;p.HP=Math.min(p.MAXHP,p.HP+a.r(0,6));a.say('You drink a healing potion.');
      } else if(key==='4'){
        if(p.Wand<1)throw Error('No wand.');p.Wand--;q.HP-=100;a.say('Your wand strikes '+q.Name+'.');b.say('A magical wand strikes you.');
      } else if(key==='T'){
        if(a.magicKind()!=='mage'||p.MPoints<5||p.MANA<40)throw Error('Thunderbolt needs mage magic, 5 magic points and 40 mana.');p.MANA-=40;q.HP-=30;a.say('Thunderbolt!');b.say('Thunderbolt strikes you.');
      } else if(key==='S'){
        if(a.magicKind()!=='mage'||p.MPoints<21||p.MANA<45)throw Error('Shield needs mage magic, 21 magic points and 45 mana.');p.MANA-=45;if(!p.shield){p.ACBACK=p.AC;p.AC-=4;p.shield=1;}a.say('A magical shield protects you.');
      } else if(key==='H'){
        if(a.magicKind()!=='cleric'||p.MPoints<5||p.MANA<1)throw Error('Healing needs cleric magic and 5 magic points.');
        if(a.r(1,20)<=p.Wis){const amount=Math.min(p.MANA,p.MAXHP-p.HP);p.HP+=amount;p.MANA-=amount;}else p.MANA=Math.max(0,p.MANA-25);a.say('You attempt a healing prayer.');
      } else if(key==='C'){
        if(a.magicKind()!=='cleric'||p.MPoints<21||p.MANA<40)throw Error('Confuse needs cleric magic, 21 magic points and 40 mana.');p.MANA-=40;
        if(a.r(1,20)<=p.Wis){f['confused:'+other]=true;a.say('Your opponent is confused.');}else a.say('Your prayer failed.');
      } else {
        const confused=f['confused:'+id]?2:0,pc=a.r(1,20);
        if(p.THAC0+confused-q.AC<=pc||pc===1){const damage=b.physicalDamage(a.r(0,p.Lev1+6)+Math.ceil(p.Str/2)+p.Sword);q.HP-=damage;a.say('You hit '+q.Name+'.');b.say(p.Name+' hits you.');}
        else {a.say('You missed '+q.Name+'.');b.say(p.Name+' misses you.');}
      }
      p.combatRounds++;f.round++;f.turn=other;
      if(q.HP<1){q.HP=0;b.s.mode='ended';b.s.deathCause='Killed by '+p.Name;}
      this.pvpDisplay(a,b);
      this.store(a);this.store(b);
      if(q.HP<1){
        q.HP=0;this.loot(a,b);a.say('You defeated '+q.Name+' and gained their possessions.');b.say('You were defeated by '+p.Name+'.');b.s.mode='ended';this.pvpDisplay(a,b,true);this.store(a);this.store(b);this.history(other,'Killed by '+p.Name);this.endFight(f);
      }
    }
    pvpDisplay(a,b,ended=false){
      if(ended){a.s.resultDisplay=a.actionMessages.slice(-8);b.s.resultDisplay=b.actionMessages.slice(-8);return;}
      a.s.pvpDisplay=a.s.pvpDisplay||{self:[],other:[]};b.s.pvpDisplay=b.s.pvpDisplay||{self:[],other:[]};
      a.s.pvpDisplay.self=a.actionMessages.slice(-4);b.s.pvpDisplay.other=b.actionMessages.slice(-4);
      for(const game of [a,b])game.s.battleDisplay=[...game.s.pvpDisplay.self,...game.s.pvpDisplay.other];
    }
    endFight(f){
      this.s.fights=this.s.fights.filter(x=>x.id!==f.id);for(const id of [f.a,f.b]){const a=this.account(id);if(a.game?.p.shield){a.game.p.AC=a.game.p.ACBACK;a.game.p.shield=0;}}
    }
    loot(winner,loser){
      const p=winner.s.p,q=loser.s.p;
      const food=q.Food,carried=winner.addFood(food);q.Food=0;if(carried<food)winner.say('You leave '+Math.round((food-carried)*10)/10+' food behind; food capacity is '+winner.foodCapacity()+'.');
      for(const key of ['Gold','Wand','potion','keys','ropes']){p[key]+=q[key];q[key]=0;}
      winner.equipStronger('sword',q.Sword);q.Sword=0;winner.equipStronger('armor',q.armorBonus);q.AC+=q.armorBonus;if(q.shield)q.ACBACK+=q.armorBonus;q.armorBonus=0;
    }
    relocateAndRest(id){
      const a=this.game(id),l=a.s.loc,m=this.map(a),choices=M.component(m,l.x,l.y).filter(([x,y])=>{const d=Math.max(Math.abs(x-l.x),Math.abs(y-l.y));return d>=2&&d<=5;});
      if(choices.length){const [x,y]=choices[a.r(0,choices.length-1)];l.x=x;l.y=y;if(l.type==='world')[a.s.p.X,a.s.p.Y]=this.sector(x,y);}
      let turns=0;
      if(this.s.config.features.offlineRest&&!this.online.has(id))while(a.s.p.HP>0&&(a.s.p.HP<a.s.p.MAXHP||a.s.p.MANA>=0&&a.s.p.MANA<a.s.p.MAXMANA)&&a.s.p.Food>0&&a.s.p.moves>0&&turns<1000){a.recover();a.accountTurn(false);turns++;}
      a.s.p.fleeShield=1;a.say('Escape protection lasts until your next game action.'+(turns?' You used '+turns+' recovery turn(s) and food after escaping.':''));if(a.s.resultDisplay)a.s.resultDisplay.push(a.s.log.at(-1));this.store(a);
    }
  }
  class Adventurer extends Base {
    constructor(world,id,snapshot,random){super(snapshot,random);this.world=world;this.id=id;this.s.config=Base.validateConfig({moves:world.s.config.moves,monsters:world.s.config.monsters,monnumb:world.s.config.monsters.length,beasts:world.s.config.beasts,beanumb:world.s.config.beasts.length});}
    say(...lines){if(this.suppressManaMessage)lines=lines.filter(line=>line!=='You feel mentally better!');if(!lines.length)return;super.say(...lines);if(this.actionMessages)this.actionMessages.push(...lines);}
    r(min,max){
      // Only the initial Stealth die uses 1..17 in Classic character creation.
      // Keep every other Classic roll and the preserved Classic engine unchanged.
      if(this.rollingCharacter&&min===1&&max===17)return super.r(3,15);
      return super.r(min,max);
    }
    roll(){
      const old=this.s.loc,oldX=this.s.p?.X,oldY=this.s.p?.Y,identity=this.s.p?.characterId,mapColor=this.world.freeColor(this.id,this.s.p?.mapColor);
      this.rollingCharacter=true;try{super.roll();}finally{delete this.rollingCharacter;}
      const p=this.s.p;p.characterId=identity||'character-'+this.world.s.nextId++;p.difficulty='Original';p.mapColor=mapColor;p.totalTurns=0;p.combatRounds=0;p.custom=this.world.s.custom;p.keys=0;p.ropes=0;p.armorBonus=0;p.fleeShield=0;
      if(old){this.s.loc=old;[p.X,p.Y]=oldX===undefined?this.world.sector(old.x,old.y):[oldX,oldY];}else {const [x,y]=this.world.spawn();[p.X,p.Y]=this.world.sector(x,y);this.s.loc={type:'world',area:'world',x,y};}
      this.s.returns=[];this.s.paidInn=null;this.s.recorded=false;p.startingStats=R.capture(p);
    }
    view(){
      const v=super.view();
      if(this.s.p)v.text=v.text.replace('Food: '+this.s.p.Food,'Food: '+Math.floor(this.s.p.Food));
      if(this.s.mode==='ended'){v.text+='\nQ) Save / Exit';v.keys=[...v.keys,'Q'];}
      if(this.s.p&&['roll','character'].includes(this.s.mode))v.text=v.text.replace('Armor Class:', 'Stealth: '+this.s.p.Stealth+'\nArmor Class:');
      if(this.s.mode==='character')v.text+='\nFood capacity: '+this.foodCapacity()+' (100 + Strength × 10)';
      if(this.s.mode==='character'&&this.world.s.config.features.armorDamageReduction)v.text+='\nArmor damage reduction: '+this.s.p.armorBonus+' (physical hits; at least 1 damage)';
      return v;
    }
    accountTurn(encounters=true){
      const p=this.s.p;if(p.moves<1){if(!this.s.enemy)this.main();this.say('No turns remain. Log out and return to start the next '+this.world.s.config.moves+'-turn session.');return false;}
      p.moves--;p.totalTurns++;p.Day++;p.fleeShield=0;
      if(p.shield){p.AC=p.ACBACK;p.shield=0;}
      const paid=this.paid();if(!paid){const tenths=this.s.loc.type==='world'?10:1;p.Food=Math.max(0,(Math.round(p.Food*10)-tenths)/10);if(!p.Food){p.HP-=2;this.say('You are very hungry! Need food!');}}
      if(p.Cloak){p.ply=0;p.MANA=Math.max(0,p.MANA-3);if(p.MANA<3){p.Cloak=0;this.say("You're out of MANA!");}}else p.ply++;
      if(p.HP<1){this.die();return false;}this.level();this.main();
      if(encounters&&this.random()<this.encounterChance())this.encounter('monster');return true;
    }
    encounterChance(){const l=this.s.loc,p=this.s.p,road=l.type==='world'&&this.world.tile(this,l.x,l.y)==='#';return C.chance(this.world.s.config,p,l.type,p.ply>1)*(road?.5:1);}
    day(){return this.accountTurn(true);}
    level(){
      const p=this.s.p,before=p.Lev1;super.level();
      if(this.world.s.config.features.stealthProgression&&p.Lev1>before&&p.Lev1%3===0&&p.Stealth<18){
        p.Stealth=Math.min(18,p.Stealth+1);this.say('Your Stealth improves to '+p.Stealth+'.');
      }
    }
    paid(){return this.world.s.config.features.inns&&this.s.loc?.type==='inn'&&this.s.paidInn===this.s.loc.area;}
    recover(){const p=this.s.p;p.HP=Math.min(p.MAXHP,p.HP+p.Con);if(p.MANA>=0)p.MANA=Math.min(p.MAXMANA,p.MANA+p.Con);}
    recordGuild(){} // Living Guild and historical records belong to the shared world.
    foodCapacity(){return 100+this.s.p.Str*10;}
    addFood(amount){const p=this.s.p,room=Math.max(0,Math.round((this.foodCapacity()-p.Food)*10)/10),carried=Math.min(room,amount);p.Food=Math.round((p.Food+carried)*10)/10;return carried;}
    awardFood(amount,message){
      const reward=amount*2,carried=this.addFood(reward);if(carried)this.say(message(carried));if(carried<reward)this.say('Food capacity: '+this.foodCapacity()+'. You cannot carry the remaining food.');
    }
    startingMonsterHP(e=this.s.enemy){
      if(e.startingHP!==undefined)return e.startingHP;
      const c=this.world.s.config,key=this.s.loc.type==='city'?'cityMonsters':this.s.loc.type==='dungeon'?'dungeonMonsters':'monsters',row=(c.features.customEncounters?c:C.defaults)[key].find(r=>r.name===e.name);
      if(!row)return Math.max(0,Number.isFinite(e.hp)?e.hp:0);
      const adjusted=row.hp+this.s.p.Y/3;return adjusted<0?10:adjusted;
    }
    dropPotion(){
      const p=this.s.p,type=this.r(1,10);
      if(type===1&&p.Str<19){p.Str++;return this.say('You found a Strength +1 potion and drink it. Strength is now '+p.Str+'.');}
      if(type===2&&p.Stealth<18){p.Stealth++;return this.say('You found a Stealth +1 potion and drink it. Stealth is now '+p.Stealth+'.');}
      p.potion++;this.say('You found a healing potion on the monster!');
    }
    equipStronger(kind,bonus){
      const p=this.s.p,field=kind==='sword'?'Sword':'armorBonus';
      if(bonus<=p[field])return false;
      if(kind==='armor'){const improvement=bonus-p.armorBonus;p.AC-=improvement;if(p.shield)p.ACBACK-=improvement;}
      p[field]=bonus;return true;
    }
    treasure(){
      const e=this.s.enemy,p=this.s.p;
      if(e.kind==='monster'&&e.treasure===2){const base=e.bonus+this.r(1,6),fortune=this.r(1,6);if(fortune===1)return this.say('You find no gold on the '+pretty(e.name)+'.');const hpBonus=Math.ceil(this.startingMonsterHP(e)/2),gold=Math.round(base*[0,0,.9,1,1.1,1.2,1.3][fortune])+hpBonus;p.Gold+=gold;return this.say('You find '+gold+' gold on the '+pretty(e.name)+' (including '+hpBonus+' for its starting HP).');}
      if(e.treasure===3){
        this.r(1,6);const type=this.r(1,3);
        if(type===1)this.dropPotion();
        if(type===2){const bonus=this.r(0,2);if(!bonus)this.say("You don't find anything on the monster.");else this.say('You found a +'+bonus+' sword! '+(this.equipStronger('sword',bonus)?'It replaces your sword.':'You keep your equal or stronger sword.'));}
        if(type===3)this.say('You found some +1 leather! '+(this.equipStronger('armor',1)?'It replaces your armor.':'You keep your equal or stronger armor.'));
        return;
      }
      if(e.treasure===1)return this.awardFood(e.bonus+this.r(1,6),amount=>'You get '+amount+' food from the '+pretty(e.name)+'.');
      const before=this.s.p.AC;super.treasure();this.s.p.armorBonus+=Math.max(0,before-this.s.p.AC);
    }
    hunt(){
      const p=this.s.p;
      if(p.Food>=this.foodCapacity())return this.say('You cannot carry more food. Capacity: '+this.foodCapacity()+' (100 + Strength × 10).');
      const n=this.r(1,6),difficulty=this.r(5,19)+this.r(5,19)+this.r(5,19),food=this.r(1,6)+p.Lev1;
      if(n<3)return this.encounter('beast');
      if(n===3)this.say("You don't find any game!");
      else if(p.Stealth+p.Dex+p.Str>=difficulty)this.awardFood(food,amount=>'You got '+amount+' food!');
      else this.say('You saw an animal, but it ran away...');
      p.ply=0;this.day();
    }
    searchForSupplies(){
      const p=this.s.p,n=this.r(1,7),damage=this.r(1,6);
      if(n===1)this.say('You find....NOTHING!');
      if(n===2){p.HP-=damage;this.say('Oops! You accidentally discovered a pit trap (the hard way)!');if(p.HP<1)return this.die();return this.encounter('beast');}
      if(n===3){const gold=this.r(1,20);p.Gold+=gold;this.say('You have found '+gold+' pieces of gold!');}
      if(n===4)this.awardFood(this.r(1,5),amount=>'You find a deserted campfire with '+amount+' food.');
      if(n===5||n===6)return this.prompt(n===5?'foundHeal':'foundPoison','You have found a potion! Drink it (y/n)?');
      if(n===7){p.HP-=5;this.say('From out of nowhere, a pit opens up from under you!','You lose 5 hit points.');return this.day();}
      p.ply=0;this.day();
    }
    encounter(kind){
      if(kind==='dragon'){if(!this.s.enemy)this.s.log=[];return super.encounter(kind);}
      const p=this.s.p,c=this.world.s.config,area=this.s.loc.type;
      let table=kind==='beast'?c.beasts:area==='city'?c.cityMonsters:area==='dungeon'?c.dungeonMonsters:c.monsters;
      if(!c.features.customEncounters){table=clone(kind==='beast'?C.defaults.beasts:area==='city'?C.defaults.cityMonsters:area==='dungeon'?C.defaults.dungeonMonsters:C.defaults.monsters);C.fitPlacements({monsters:kind==='monster'?table:[],beasts:kind==='beast'?table:[]},this.world.s.map);}
      // The recovered dungeon format places creatures by difficulty, rather
      // than its unrelated outdoor minimum-sector columns.
      const available=table.filter(e=>area==='dungeon'&&kind!=='beast'?e.level<=this.s.loc.depth*2:p.X>=e.minX&&p.Y>=e.minY);
      if(!available.length){this.say('No creatures inhabit this sector.');return this.main();}
      const e={...clone(available[this.r(0,available.length-1)]),kind};e.hp+=kind==='beast'?p.X/3:p.Y/3;e.hp=kind==='beast'?Math.max(20,e.hp):e.hp<0?10:e.hp;e.xp=Math.max(kind==='beast'?100:20,e.xp+p.X+p.Y);
      if(!this.s.enemy)this.s.log=[];
      e.startingHP=Math.max(0,e.hp);this.s.enemy=e;this.s.mode='combat';this.say('You are being attacked by a '+pretty(e.name)+'.');
    }
    combat(key){
      if(['*','~'].includes(key))return this.say('Classic combat cheats are disabled in the shared world.');
      const p=this.s.p;if(key==='4'){if(p.Wand<1)return this.say('No wand remains.');p.Wand--;p.combatRounds++;const e=this.s.enemy;if(e.kind==='dragon'){e.hp-=100;this.say('The Wand zaps the dragon with a blue bolt of electricity.');if(e.hp<1)return this.win();return;}this.say('Ok. The '+pretty(e.name)+' is nothing but ashes.');return this.win(e.kind!=='beast');}if(key==='2'){
        if(this.s.enemy.kind==='dragon'||this.r(0,6)<3){delete this.s.enemy;p.ply=0;this.say('You got away!');return this.accountTurn(false);}
        this.say('You failed to run away from a '+pretty(this.s.enemy.name)+'.');
        // A failed escape gives a 35% opportunity to retaliate;
        // the normal hit check still decides whether the attack connects.
        if(this.random()<.35){
          const e=this.s.enemy,damage=this.physicalDamage(e.damage+this.r(Math.max(0,1-e.damage),e.die)),roll=this.r(1,20);
          if(e.hit-p.AC<=roll||roll===1){p.HP-=damage;this.say('The '+pretty(e.name)+' hits you for '+damage+' damage!');if(p.HP<1)return this.die();}
          else this.say('The '+pretty(e.name)+' misses!');
        }
        return;
      }
      if(key==='1'||key==='4'&&p.Wand||key==='5'&&p.potion)p.combatRounds++;
      if(key==='1'&&this.world.s.config.features.armorDamageReduction)return this.armoredCombatRound();
      return super.combat(key);
    }
    physicalDamage(amount){return this.world.s.config.features.armorDamageReduction?Math.max(1,amount-this.s.p.armorBonus):amount;}
    armoredCombatRound(){
      // Same rolls/order, hit rules and wording as Classic.combat('1'). Only
      // an enemy's successful physical hit changes, before HP/death handling.
      const p=this.s.p,e=this.s.enemy,name=e.name.replaceAll('_','-');
      const damage=this.r(0,p.Lev1+6)+Math.ceil(p.Str/2)+p.Sword;
      const enemyDamage=this.physicalDamage(e.damage+this.r(Math.max(0,1-e.damage),e.die));
      const pc=this.r(1,20),mc=this.r(1,20);
      if(p.THAC0-e.ac<=pc||pc===1){
        e.hp-=damage;this.say('You '+['hit','slice','wound','cut','impale'][this.r(0,4)]+` the ${name} for ${damage} damage!`);
        if(e.hp<1)return this.win();
      }else this.say('You missed the '+name+'.');
      if(e.hit-p.AC<=mc||mc===1){p.HP-=enemyDamage;this.say(`The ${name} hits you for ${enemyDamage} damage!`);if(p.HP<1)return this.die();}
      else this.say('The '+name+' misses!');
    }
    input(raw){
      const key=String(raw).trim().toUpperCase();
      if(this.s.mode==='ended'&&key==='Q'){this.s.logout=true;return;}
      if(this.s.mode==='main'&&key){this.s.log=[];delete this.s.resultDisplay;delete this.s.battleDisplay;} // A new action replaces the previous result panel.
      if(this.s.mode==='main'&&this.s.innConfirm)return this.innInput(key);
      if(this.s.mode==='main'&&this.s.market&&this.world.s.config.features.shops)return this.marketInput(key);
      if(this.s.mode==='name'&&this.world.s.players.some(a=>a.id!==this.id&&a.game?.p?.HP>0&&!a.game.won&&a.game.p.Name===key))return this.say('That living character name is already in use.');
      if(this.s.mode==='main'&&this.s.p.moves<1&&!['C','P','Q','?','X'].includes(key))return this.say('No turns remain. Save/logout, then log in for another session.');
      if(this.s.mode==='teleport'&&['1','2'].includes(key)){
        if(this.s.p.MANA<40)return this.say('You need 40 mana.');this.s.p.MANA-=40;this.closeMarket();delete this.s.statPotionPrices;const [x,y]=this.world.spawn();this.s.loc={type:'world',area:'world',x,y};[this.s.p.X,this.s.p.Y]=this.world.sector(x,y);this.s.returns=[];this.s.paidInn=null;this.say('You find yourself in surroundings anew!');return this.day();
      }
      return super.input(raw);
    }
    command(key){
      const p=this.s.p;if(directions[key])return this.move(...directions[key]);
      if(key==='5'){
        if(this.s.loc.type==='inn'&&!this.paid())return this.say('Pay for your inn visit before resting here.');
        if(this.paid())this.say('Meals are included; carried food is preserved.');
        this.suppressManaMessage=p.MANA<0||p.MANA>=p.MAXMANA;
        try{return super.command(key);}finally{delete this.suppressManaMessage;} // Preserve amounts; report mana improvement only when missing mana was restored.
      }
      if(key==='K')return this.prompt('suicide','End this character permanently (y/n)? Your account and past records will remain.');
      if(key==='R'&&this.s.loc.type==='inn'){if(this.paid())return this.say('Your inn visit is already paid. Use 5 to rest.');this.s.innConfirm=true;this.s.innQuote=this.world.s.config.innPrice;return;}
      if(key==='E')return this.enter();
      if(key==='D')return this.disarmTraps();
      if(key==='I')return this.openMarket();
      if(this.s.loc.type==='shop'&&['B','S'].includes(key)){this.openMarket();return this.setTrade(key==='B'?'buy':'sell');}
      if(key==='M')return this.say('Use the numeric keypad to move. E enters a city, cave, shop or staircase.');
      if(key==='Q')return this.prompt('quit','Do you really want to save and quit (y/n)?');
      if(key==='X')return this.say('Use World settings for add-ons and editable lists; ASCII/ANSI above changes display.');
      if(['W','Y','P','N','?'].includes(key))return this.say('Use Nearby / Messages, Players, Notice or Guide above the screen.');
      if(['~','@','F'].includes(key))return this.say('Free encounter and move-counter cheats are disabled in this shared world.');
      if(key==='H'&&this.s.loc.type!=='world')return this.say('Hunt outside the city or dungeon.');
      return super.command(key);
    }
    confirm(key){if(this.s.action==='quit'){
      if(key==='Y'){this.s.logout=true;this.s.mode='main';this.say('Saving game... Character saved.');}else if(key==='N')this.main();return;
    }return super.confirm(key);}
    move(dx,dy){
      const l=this.s.loc,m=this.world.map(this),p=this.s.p,distance=1;let moved=false;
      for(let i=0;i<distance;i++){
        const x=l.x+dx,y=l.y+dy;
        if(m.type==='dungeon'&&M.inside(m,x,y)&&m.tiles[y*m.width+x]==='~'&&p.ropes>0){p.ropes--;m.tiles[y*m.width+x]=' ';this.world.s.changes[this.world.key(this,x,y)]=' ';this.say('You secure a rope across the chasm.');}
        if(!M.passable(m,x,y)||dx&&dy&&(!M.passable(m,l.x+dx,l.y)||!M.passable(m,l.x,l.y+dy))){if(!moved)this.say('Your way is blocked. Use E beside a closed or locked door.');break;}
        l.x=x;l.y=y;moved=true;if(l.type==='world')[p.X,p.Y]=this.world.sector(x,y);this.collect();
        if(this.s.mode==='ended'||this.s.mode==='combat'||m.features?.[x+','+y]||['C','D','F'].includes(m.tiles[y*m.width+x]))break;
      }
      if(moved&&p.HP>0)this.day();
    }
    nearbyTraps(){
      if(this.s.loc.type!=='dungeon')return [];
      const l=this.s.loc,m=this.world.map(this);
      return Object.entries(m.features).filter(([key,f])=>{
        const [x,y]=key.split(',').map(Number),dx=x-l.x,dy=y-l.y;
        return f.kind==='trap'&&Math.max(Math.abs(dx),Math.abs(dy))<=1&&M.passable(m,x,y)&&
          (!dx||!dy||M.passable(m,l.x+dx,l.y)&&M.passable(m,l.x,l.y+dy));
      });
    }
    search(){
      if(this.s.loc.type!=='dungeon')return this.searchForSupplies();
      let count=0;
      for(const [key] of this.nearbyTraps()){
        const [x,y]=key.split(',').map(Number),persistent=this.world.key(this,x,y),change=this.world.s.changes[persistent];
        if(change===undefined||change==='!'){this.world.s.changes[persistent]='!';count++;}
      }
      this.say(count?'You discover '+count+' nearby trap'+(count===1?'':'s')+'! Marked ! on the map. Use D to disarm.':'You find no active traps within one step.');
      return this.day();
    }
    disarmTraps(){
      if(this.s.loc.type!=='dungeon')return this.say('Search inside a dungeon to reveal nearby traps first.');
      let count=0;
      for(const [key] of this.nearbyTraps()){
        const [x,y]=key.split(',').map(Number),persistent=this.world.key(this,x,y);
        if(this.world.s.changes[persistent]==='!'){this.world.s.changes[persistent]='T';count++;}
      }
      if(!count)return this.say('No revealed active traps within one step. Use S to search.');
      this.say('You safely disarm '+count+' nearby trap'+(count===1?'':'s')+'.');return this.day();
    }
    collect(){
      const l=this.s.loc,m=this.world.regionMap(l),f=m.features?.[l.x+','+l.y],key=this.world.key(this,l.x,l.y),p=this.s.p;
      if(!f||this.world.s.changes[key]!==undefined&&!(f.kind==='trap'&&this.world.s.changes[key]==='!'))return;
      if(f.kind==='gold'){p.Gold+=f.amount;this.say('You find '+f.amount+' gold.');}
      else if(f.kind==='key'){p.keys++;this.say('You pick up a key.');}
      else if(f.kind==='rope'){p.ropes++;this.say('You pick up a rope.');}
      else if(f.kind==='trap'){p.HP-=this.r(1,6);this.say('A hidden trap wounds you.');}
      else return;this.world.s.changes[key]=f.kind==='trap'?'T':' ';if(p.HP<1)this.die();
    }
    enter(){
      const l=this.s.loc,c=this.world.s.config,m=this.world.map(this);
      if(l.type==='world'){
        const site=this.world.s.map.sites.find(s=>s.x===l.x&&s.y===l.y);if(!site)return this.say('Stand on C, D or F, then press E.');
        if(site.type==='lair')return this.encounter('dragon');
        if(!c.features[site.type==='city'?'cities':'dungeons'])return this.say('That exploration add-on is disabled.');
        this.s.returns.push(clone(l));const next=site.type==='city'?M.city(site):M.dungeon(this.world.s.seed,site,1);
        this.s.loc={type:site.type,area:site.id+(site.type==='dungeon'?':1':''),site:site.id,depth:1,x:next.entry[0],y:next.entry[1]};this.say('You enter '+next.name+'.');return this.day();
      }
      const feature=m.features?.[l.x+','+l.y];
      if(feature?.kind==='exit'){
        this.s.paidInn=null;this.closeMarket();delete this.s.statPotionPrices;this.s.loc=this.s.returns.pop()||{type:'world',area:'world',x:this.s.p.X,y:this.s.p.Y};this.say('You leave. Any inn protection ends.');return this.day();
      }
      if(l.type==='city'&&feature&&['general','blacksmith','magical','inn'].includes(feature.kind)){
        if(!c.features[feature.kind==='inn'?'inns':'shops'])return this.say('That add-on is disabled.');
        this.s.returns.push(clone(l));const next=M.shop(feature.kind,feature.name);this.s.loc={...l,type:feature.kind==='inn'?'inn':'shop',area:l.site+':'+feature.kind,kind:feature.kind,name:feature.name,x:next.entry[0],y:next.entry[1]};
        delete this.s.statPotionPrices;this.preparePotionPrices();this.s.market=feature.kind==='inn'?null:feature.kind;delete this.s.inquireOffer;if(this.s.market)this.setTrade('menu');this.say(feature.kind==='inn'?'A PAID stay includes meals, rest and optional protection until you leave.':'Use B to buy or S to sell.');return this.accountTurn(false);
      }
      if(l.type==='dungeon'&&feature&&['up','down'].includes(feature.kind)){
        l.depth+=feature.kind==='down'?1:-1;l.area=l.site+':'+l.depth;const next=this.world.regionMap(l);
        const landing=feature.kind==='up'?Object.entries(next.features).find(([,f])=>f.kind==='down'):null;
        [l.x,l.y]=landing?landing[0].split(',').map(Number):next.entry;this.say('You take the stairs.');return this.day();
      }
      // Door interaction uses original O/C/L symbols; a key is consumed on unlock.
      for(const [dx,dy] of [[0,0],...Object.values(directions)]){
        const x=l.x+dx,y=l.y+dy,symbol=this.world.tile(this,x,y);
        if(['C','L'].includes(symbol)&&l.type==='dungeon'){
          if(symbol==='L'&&this.s.p.keys<1)return this.say('A key is needed.');if(symbol==='L')this.s.p.keys--;this.world.s.changes[this.world.key(this,x,y)]='O';this.say('You open the door.');return this.day();
        }
      }
      this.say(l.type==='inn'?'Use Pay inn / Rest. Leave through O and press E.':'There is nothing to enter here. Find O to leave.');
    }
    dragonClue(){
      const m=this.world.s.map,fortress=m.sites.find(site=>site.type==='lair');if(!fortress)return 'Rumor: no reliable word of the Dragon Fortress.';
      const [x,y]=this.world.sector(fortress.x,fortress.y),dx=x-this.s.p.X,dy=y-this.s.p.Y,distance=Math.max(Math.abs(dx),Math.abs(dy));
      if(!distance)return 'Dragon rumor: you are at the Dragon Fortress. Press E when you are ready to enter.';
      const direction=(dy>0?'north':dy<0?'south':'')+(dx>0?'east':dx<0?'west':''),scale=Math.max(m.width,m.height);
      if(distance>Math.max(24,Math.ceil(scale*.35)))return 'Dragon rumor: the fortress lies far to the '+direction+'.';
      if(distance>Math.max(12,Math.ceil(scale*.15)))return 'Dragon rumor: the fortress lies '+direction+', roughly '+Math.ceil(distance/10)*10+' sectors away.';
      if(distance>8){const parts=[];if(dy)parts.push(Math.abs(dy)+' sectors '+(dy>0?'north':'south'));if(dx)parts.push(Math.abs(dx)+' sectors '+(dx>0?'east':'west'));return 'Dragon rumor: the fortress is '+parts.join(' and ')+'.';}
      return 'Dragon rumor: the fortress is nearby at sector ('+x+','+y+'). Look for F on the outdoor map; stand on it and press E when ready.';
    }
    preparePotionPrices(){
      if(this.s.loc.type!=='shop'||this.s.loc.kind!=='magical'||this.s.statPotionPrices)return;
      this.s.statPotionPrices={};for(const item of this.world.s.config.items)if(['strength','stealth'].includes(item.kind)&&item.shop==='magical'){const base=Math.max(500,item.price);this.s.statPotionPrices[item.id]=this.r(base,base+200);}
    }
    openMarket(){
      const c=this.world.s.config;if(!c.features.shops)return this.say('Trading is disabled in this world.');this.s.market=this.s.loc.type==='shop'?this.s.loc.kind:'inquire';this.preparePotionPrices();delete this.s.inquireOffer;
      if(this.s.market==='inquire')this.s.inquireOffer=c.items.map(item=>{const statPotion=['strength','stealth'].includes(item.kind),markup=this.r(statPotion?10:c.inquireMarkupMin,statPotion?50:c.inquireMarkupMax);return {id:item.id,basePrice:item.price,markup,price:item.kind==='food'?item.price:C.inquirePrice(['strength','stealth'].includes(item.kind)?Math.max(500,item.price):item.price,markup)};});
      this.setTrade('menu');this.say('Choose a trading key.');
    }
    setTrade(mode,page=0){this.s.tradeMode=mode;this.s.tradePage=page;delete this.s.tradeItem;}
    closeMarket(){this.s.market=null;delete this.s.inquireOffer;delete this.s.tradeMode;delete this.s.tradePage;delete this.s.tradeItem;}
    tradeItems(){return this.world.s.config.items.filter(i=>this.s.market==='inquire'||i.shop===this.s.market);}
    saleItems(){
      const p=this.s.p,stock=this.world.s.config.items,fields={food:'Food',key:'keys',rope:'ropes',potion:'potion',wand:'Wand'},offers=[];
      for(const item of stock){
        const field=fields[item.kind];if(!field||p[field]<item.amount)continue;
        const unit=Math.min(...stock.filter(i=>i.kind===item.kind).map(i=>i.price/i.amount));
        const price=Math.floor(unit*item.amount*(item.kind==='food'?.6:.7));
        if(price>0)offers.push({id:item.id,name:item.name,kind:item.kind,amount:item.amount,price});
      }
      for(const [kind,field] of [['sword','Sword'],['armor','armorBonus']]){
        const candidates=stock.filter(i=>i.kind===kind&&i.amount<=p[field]);if(!candidates.length||p[field]<=0)continue;
        const amount=Math.max(...candidates.map(i=>i.amount)),item=candidates.filter(i=>i.amount===amount).sort((a,b)=>a.price-b.price)[0],price=Math.floor(item.price*.7);
        if(price>0)offers.push({id:item.id,name:'Current '+kind+' (+'+p[field]+')',kind,amount:p[field],price});
      }
      return offers;
    }
    marketView(){
      const p=this.s.p,shop=this.s.loc.type==='shop',mode=this.s.tradeMode||'menu',stock=mode==='sell'||mode==='confirmSell'?this.saleItems():this.tradeItems(),page=Math.min(this.s.tradePage||0,Math.max(0,Math.ceil(stock.length/9)-1)),items=stock.slice(page*9,page*9+9);
      const heading=shop?(this.s.loc.name||'Shop'):'Traveling Inquire merchant';
      const options=[],add=(key,label,disabled=false)=>options.push({key,label,disabled});let text=heading+'\n';
      if(mode==='menu'){
        text+='\n'+this.dragonClue()+'\n';
        add('B','Buy / inquire about stock');add('S','Sell');add('Q','Return to game commands');
      }else if(mode==='confirmBuy'||mode==='confirmSell'){
        const item=stock.find(i=>i.id===this.s.tradeItem),sell=mode==='confirmSell';
        if(item){const price=sell?item.price:this.priceFor(item);text+=(sell?'Sell ':'Buy ')+item.name+' for '+price+' gold?';
          if(!sell&&['strength','stealth'].includes(item.kind))text+='\nConsumed now: permanent '+(item.kind==='strength'?'Strength +1 (maximum 19).':'Stealth +1 (maximum 18).');
          if(sell&&['sword','armor'].includes(item.kind))text+='\nSelling removes the entire equipped '+item.kind+' bonus.';
          text+='\nA completed trade uses one normal turn.';add('Y',sell?'Sell':'Buy',p.moves<1||!sell&&p.Gold<price);add('N','Cancel');}
        else {text+='This item is no longer available.';add('Q','Return to menu');}
      }else{
        const sell=mode==='sell';text+=(sell?'Choose what to sell':'Choose what to buy')+' — page '+(page+1)+' of '+Math.max(1,Math.ceil(stock.length/9));
        if(!shop&&!sell)text+='\nFood keeps the shop price; other purchases include the traveling markup.';
        if(sell)text+='\nFood sells at 60%; other items at about 70% of shop value. Prices round down.';
        if(!items.length)text+='\nNothing available'+(sell?' to sell.':'.');
        for(const [index,item] of items.entries())add(String(index+1),item.name+' — '+(sell?item.price:this.priceFor(item))+' gold');
        if(page>0)add('P','Previous page');if((page+1)*9<stock.length)add('N','Next page');add('Q','Return to buy/sell menu');
      }
      return {text,options,page};
    }
    marketInput(key){
      if(key==='I'){this.setTrade('menu');return;}
      const mode=this.s.tradeMode||'menu',view=this.marketView();
      if(!view.options.some(o=>o.key===key))return this.say('Choose one of the displayed trading keys. I returns to the buy/sell menu.');
      if(key==='Q'){if(mode!=='menu')this.setTrade('menu');else this.closeMarket();return;}
      if(mode==='menu'){this.setTrade(key==='B'?'buy':'sell');return;}
      if(mode==='confirmBuy'||mode==='confirmSell'){
        const page=this.s.tradePage||0;if(key==='Y'){if(mode==='confirmSell')this.sell(this.s.tradeItem);else this.buy(this.s.tradeItem);}
        this.setTrade(mode==='confirmSell'?'sell':'buy',page);return;
      }
      if(key==='N'||key==='P'){this.setTrade(mode,view.page+(key==='N'?1:-1));return;}
      const stock=mode==='sell'?this.saleItems():this.tradeItems(),item=stock[view.page*9+Number(key)-1];
      if(item){this.s.tradePage=view.page;this.s.tradeMode=mode==='sell'?'confirmSell':'confirmBuy';this.s.tradeItem=item.id;}
    }
    priceFor(item){
      if(this.s.market!=='inquire')return ['strength','stealth'].includes(item.kind)?this.s.statPotionPrices?.[item.id]??Math.max(500,item.price):item.price;
      const quote=this.s.inquireOffer?.find(q=>q.id===item.id);
      if(!quote||quote.basePrice!==item.price)throw Error('Open Inquire again for a current offer.');return item.kind==='food'?item.price:quote.price;
    }
    buy(id){
      const c=this.world.s.config,p=this.s.p,item=c.items.find(i=>i.id===id),market=this.s.market;
      if(this.s.mode!=='main'||!c.features.shops||!market||!item||market!=='inquire'&&item.shop!==market)throw Error('That item is not available here.');
      if(p.moves<1)throw Error('No turns remain.');const price=this.priceFor(item);if(p.Gold<price)throw Error('Not enough gold.');
      if(item.kind==='sword'&&p.Sword>=item.amount)throw Error('You already have an equal or stronger sword.');
      if(item.kind==='armor'&&p.armorBonus>=item.amount)throw Error('Your purchased armor is already as strong.');
      if(item.kind==='stealth'&&p.Stealth>=18)throw Error('Your Stealth is already at its maximum of 18.');
      if(item.kind==='strength'&&p.Str>=19)throw Error('Your Strength is already at its maximum of 19.');
      if(item.kind==='food'&&p.Food+item.amount>this.foodCapacity())throw Error('Food capacity: '+this.foodCapacity()+'. You can carry only '+Math.max(0,Math.round((this.foodCapacity()-p.Food)*10)/10)+' more food; this pack contains '+item.amount+'.');
      p.Gold-=price;
      if(item.kind==='strength')p.Str=Math.min(19,p.Str+item.amount);
      if(item.kind==='stealth')p.Stealth=Math.min(18,p.Stealth+item.amount);
      if(item.kind==='food')this.addFood(item.amount);if(item.kind==='key')p.keys+=item.amount;if(item.kind==='rope')p.ropes+=item.amount;
      if(item.kind==='wand')p.Wand+=item.amount;if(item.kind==='potion')p.potion+=item.amount;if(item.kind==='skill')p.THAC0-=item.amount;
      if(item.kind==='sword')p.Sword=item.amount;
      if(item.kind==='armor'){p.AC-=item.amount-p.armorBonus;p.armorBonus=item.amount;}
      this.say('You buy '+item.name+' for '+price+' gold.');this.accountTurn(this.s.loc.type!=='shop');
    }
    sell(id){
      const p=this.s.p,l=this.s.loc;
      if(this.s.mode!=='main'||this.world.fightFor(this.id)||!this.world.s.config.features.shops||!this.s.market||l.type!=='shop'&&this.s.market!=='inquire')throw Error('Open a shop or Inquire outside combat to sell.');
      if(p.moves<1)throw Error('No turns remain.');const item=this.saleItems().find(i=>i.id===id);if(!item)throw Error('You do not have that item to sell.');
      const field=({food:'Food',key:'keys',rope:'ropes',potion:'potion',wand:'Wand'})[item.kind];
      if(field)p[field]=item.kind==='food'?Math.round((p[field]-item.amount)*10)/10:p[field]-item.amount;
      if(item.kind==='sword')p.Sword=0;
      if(item.kind==='armor'){p.AC+=p.armorBonus;if(p.shield)p.ACBACK+=p.armorBonus;p.armorBonus=0;}
      p.Gold+=item.price;this.say('You sell '+item.name+' for '+item.price+' gold.');this.accountTurn(l.type!=='shop');
    }
    innView(){
      return {text:(this.s.loc.name||'Inn')+'\nRent a room for '+this.world.s.config.innPrice+' gold?\nMeals and repeat rest are included until you leave.',options:[{key:'Y',label:'Pay '+this.world.s.config.innPrice+' gold',disabled:this.s.p.Gold<this.world.s.config.innPrice||this.s.p.moves<1},{key:'N',label:'Cancel'}]};
    }
    innInput(key){
      if(key==='N'||key==='Q'){delete this.s.innConfirm;delete this.s.innQuote;return;}
      if(key!=='Y')return this.say('Y pays for the inn; N cancels.');
      if(this.s.innQuote!==this.world.s.config.innPrice){this.s.innQuote=this.world.s.config.innPrice;return this.say('The inn price changed. Review it and choose Y or N.');}
      this.payInn();delete this.s.innConfirm;delete this.s.innQuote;
    }
    payInn(){
      const c=this.world.s.config,p=this.s.p;if(!c.features.inns||this.s.loc.type!=='inn'||this.s.mode!=='main')throw Error('Enter an inn outside combat.');if(this.paid())throw Error('This visit is already paid.');if(p.Gold<c.innPrice)throw Error('Not enough gold for the inn.');if(p.moves<1)throw Error('No turns remain.');
      p.Gold-=c.innPrice;this.s.paidInn=this.s.loc.area;this.say('Paid '+c.innPrice+' gold. Meals and repeat rest are included until you leave. No real-time expiry.');this.accountTurn(false);
    }
    description(){
      const l=this.s.loc,m=this.world.map(this),symbol=m.tiles[l.y*m.width+l.x],feature=m.features?.[l.x+','+l.y];
      if(l.type==='world'){const site=m.sites.find(s=>s.x===l.x&&s.y===l.y);return site?site.name+' — E to enter.':({' ':'Open plains.','&':'Forest.','~':'Marsh and scrub.','=':'Desert.','#':'A road connecting settlements and cave entrances.'})[symbol]||'Wilderness.';}
      if(feature?.kind==='trap')return m.name+'. '+(symbol==='T'?'This trap is safe; it has been sprung or disarmed.':'Active trap — use D nearby to disarm after searching.');
      return m.name+'. '+(feature?feature.name+' — E to use.':l.type==='inn'?(this.paid()?'Paid visit: meals and repeat rest included. Protection lasts until you leave.':'Payment required for meals, rest and protection.'):'Explore with the keypad; E enters buildings, uses stairs or opens nearby doors.');
    }
  }
  g.MythWorld=World;g.MythAdventurer=Adventurer;if(node)module.exports={World,Adventurer};
})(globalThis);
