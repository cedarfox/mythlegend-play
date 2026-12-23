/* MythLegend v0.95 browser adaptation. Mark Fox / Foxware. See LICENSE.txt.
 * Rules trace to reference/v0.95/MythLegend.txt. No emulator or BBS service.
 * A serializable state machine replaces ARexx's recursive, non-returning menus.
 */
(function (g) {
  'use strict';
  const D = typeof module !== 'undefined' ? require('./original-data.js') : g.MythData;
  const FILE_SETTINGS = typeof module !== 'undefined' ? require('./settings.js') : g.MythSettings;
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const pretty = s => s.replaceAll('_', '-');
  const stats = ['Str', 'Int', 'Wis', 'Dex', 'Con', 'Chr'];
  class MythGame {
    constructor(snapshot, random = Math.random) {
      this.random = random;
      this.s = snapshot ? MythGame.validate(snapshot) : {version: 1, mode: 'title', p: null, log: [], notice: '', expert: false, mono: false};
      this.s.config=MythGame.validateConfig(this.s.config || FILE_SETTINGS || {});
      this.s.guild=this.s.guild || [];
    }
    static validateConfig(input) {
      if(!input || typeof input!=='object' || Array.isArray(input))throw Error('Invalid game setup.');
      const c={...D.defaults,...input};
      for(const k of ['bbsname','sysopname'])if(typeof c[k]!=='string' || !c[k].trim() || c[k].length>60)throw Error(k+' must contain 1–60 characters.');
      for(const [k,min,max] of [['moves',1,1000000],['levhigh',0,32],['dragHP',1,1000000000],['dragGold',0,1000000000000]])
        if(!Number.isSafeInteger(c[k]) || c[k]<min || c[k]>max)throw Error(`${k} must be a whole number from ${min} to ${max}.`);
      for(const k of ['monsters','beasts']) {
        c[k]=c[k]??D[k];
        if(!Array.isArray(c[k]) || c[k].length<1 || c[k].length>500)throw Error(k+' must contain 1–500 entries.');
        c[k]=c[k].map((row,i)=>{
          const keys=['hp','ac','hit','damage','xp','treasure','bonus','level','die','minX','minY'];
          if(!row || typeof row.name!=='string' || !/^[A-Za-z0-9_-]{1,40}$/.test(row.name) || keys.some(f=>!Number.isSafeInteger(row[f]) || Math.abs(row[f])>1e12))throw Error(`${k}, row ${i+1}: expected a name and eleven whole numbers.`);
          if(row.hp<1 || row.xp<0 || row.die<0 || row.die+row.damage<1 || row.bonus<0 || row.level<0 || row.treasure<0 || row.treasure>3)throw Error(`${k}, row ${i+1}: invalid HP, damage, experience, level or treasure.`);
          return Object.fromEntries(['name',...keys].map(f=>[f,row[f]]));
        });
      }
      for(const [k,table] of [['monnumb','monsters'],['beanumb','beasts']])
        if(!Number.isInteger(c[k]) || c[k]<1 || c[k]>c[table].length)throw Error(`${k} must be from 1 to ${c[table].length}, the number of ${table} rows.`);
      return JSON.parse(JSON.stringify(Object.fromEntries([...Object.keys(D.defaults),'monsters','beasts'].map(k=>[k,c[k]]))));
    }
    static parseCreatures(text) {
      const fields=['name','hp','ac','hit','damage','xp','treasure','bonus','level','die','minX','minY'];
      return text.trim().split(/\r?\n/).map((line,i)=>{
        const values=line.trim().split(/\s+/);
        if(values.length!==12)throw Error(`Creature row ${i+1} needs a name and eleven numbers.`);
        return Object.fromEntries(fields.map((k,n)=>[k,n?Number(values[n]):values[n]]));
      });
    }
    static formatCreatures(rows) {
      return rows.map(row=>['name','hp','ac','hit','damage','xp','treasure','bonus','level','die','minX','minY'].map(k=>row[k]).join(' ')).join('\n');
    }
    configure(input) {
      this.s.config=MythGame.validateConfig(input);
      // Current encounter and remaining session moves are deliberately unchanged.
    }
    static validate(s) {
      const modes = ['title', 'name', 'race', 'class', 'roll', 'main', 'confirm', 'character', 'settings', 'rename', 'notice', 'cast', 'teleport', 'heal', 'combat', 'battlecast', 'ended'];
      if (!s || s.version !== 1 || !modes.includes(s.mode) || !Array.isArray(s.log) || s.log.some(x => typeof x !== 'string') || s.log.length > 40) throw Error('Not a MythLegend browser save.');
      if (s.p) {
        const p = s.p;
        const numeric = [...stats, 'Stealth','HP','MAXHP','MANA','MAXMANA','AC','Gold','Food','Day','Lev1','Exp1','THAC0','Sword','Wand','potion','MPoints','Cloak','X','Y','ply','moves','shield','ACBACK'];
        if (numeric.some(k => !Number.isFinite(p[k]) || Math.abs(p[k]) > 1e15) || !D.races.includes(p.Race) || !D.classes.includes(p.Class1) || typeof p.Name !== 'string' || p.Name.length > 24 || p.Lev1 < 0 || p.Lev1 > 32 || !Number.isInteger(p.Lev1) || p.MAXHP < 1 || p.Food < 0 || p.Gold < 0) throw Error('Invalid character data.');
      } else if (!['title', 'name', 'race', 'class'].includes(s.mode)) throw Error('Missing character.');
      if (['combat','battlecast'].includes(s.mode) || s.mode === 'heal' && s.healBattle) {
        const e = s.enemy;
        if (!e || typeof e.name !== 'string' || !['monster','beast','dragon'].includes(e.kind) || ['hp','ac','hit','damage','xp','treasure','bonus','die'].some(k => !Number.isFinite(e[k]))) throw Error('Invalid encounter data.');
      }
      if (s.mode === 'confirm' && !['new','origin','quit','suicide','use','foundHeal','foundPoison','wand','sword','potion','notice'].includes(s.action)) throw Error('Invalid prompt.');
      if (s.mode === 'confirm' && typeof s.question !== 'string') throw Error('Missing prompt text.');
      if (s.mode === 'confirm' && s.action === 'sword' && (!s.offer || !Number.isInteger(s.offer.bonus) || s.offer.bonus<1 || s.offer.bonus>7 || s.offer.price!==[0,100,300,600,950,1350,1900,3200][s.offer.bonus])) throw Error('Invalid shop offer.');
      if (['race','class','roll'].includes(s.mode) && (!s.draft || typeof s.draft.Name!=='string' || !/^[A-Z0-9 _'-]{1,24}$/.test(s.draft.Name) || s.mode!=='race' && !D.races.includes(s.draft.Race))) throw Error('Invalid character creation data.');
      if (s.mode==='name' && (!s.draft || typeof s.draft!=='object')) throw Error('Missing character creation data.');
      if (s.mode==='roll' && !D.classes.includes(s.draft.Class1)) throw Error('Invalid class selection.');
      if(s.config)s.config=MythGame.validateConfig(s.config);
      if(s.guild && (!Array.isArray(s.guild) || s.guild.length>500 || s.guild.some(r=>!r || typeof r.name!=='string' || r.name.length>24 || !Number.isInteger(r.level) || r.level<0 || r.level>32 || !Number.isFinite(r.xp) || !['died','retired'].includes(r.outcome))))throw Error('Invalid Guild records.');
      return JSON.parse(JSON.stringify(s));
    }
    snapshot() { return JSON.parse(JSON.stringify(this.s)); }
    r(a, b) { return a + Math.floor(this.random() * (b - a + 1)); }
    say(...lines) { this.s.log.push(...lines); this.s.log = this.s.log.slice(-12); }
    prompt(action, text) { Object.assign(this.s, {mode: 'confirm', action, question: text}); }
    main() {
      const p = this.s.p;
      if (p.HP < 1) return this.die();
      p.HP = Math.min(p.HP, p.MAXHP);
      if (p.MANA >= 0) p.MANA = Math.min(p.MANA, p.MAXMANA);
      this.s.mode = 'main';
    }
    create() {
      this.s.log = [];
      this.s.mode = 'name';
      this.s.draft = {};
      this.s.p = null; this.s.savedCharacter=false; this.s.won=false;
      delete this.s.enemy;
    }
    roll() {
      const {Name, Race, Class1} = this.s.draft;
      const p = {Name, Race, Class1, AC:10, HP:this.r(5,20), Stealth:this.r(1,17), MANA:-1, MAXMANA:0, MPoints:0,
        Gold:120, Food:7, Day:1, Lev1:0, Exp1:0, THAC0:19, Sword:0, Wand:0, potion:0, Cloak:0,
        X:1+this.r(1,100), Y:1+this.r(1,100), ply:0, moves:this.s.config.moves, shield:0, ACBACK:0};
      for (const k of stats) p[k] = this.r(7,18);
      const mods = {
        Human:{HP:5}, Half_Elf:{HP:4,Str:-1,Wis:1,Stealth:5}, Elf:{HP:3,Str:-1,Int:1,Dex:1,Con:-1,Stealth:7},
        Dwarf:{HP:4,Str:2,Int:-1,Chr:-1,Stealth:2}, Gnome:{HP:2,Str:-1,Con:-1,Wis:1,Dex:1,Stealth:3},
        Halfling:{HP:2,Str:-2,Dex:2,Stealth:4},
        Fighter:{Str:2,Int:-2,Chr:-1,Con:1}, Rogue:{Dex:2,Chr:1,Wis:-2,Con:-1}, Ranger:{Dex:1,Str:1,Con:-1,Chr:-1},
        Mage:{Str:-1,Int:2,Chr:-1}, Cleric:{Wis:2,Int:-1,Chr:-1}, Thief:{Dex:3,Wis:-2,Chr:1,Str:-1,Con:-1}
      };
      for (const key of [Race, Class1]) for (const [k,v] of Object.entries(mods[key])) p[k] += v;
      p.HP = Math.min(p.HP,20); p.MAXHP = p.HP; p.Stealth = Math.min(p.Stealth,18);
      if (['Elf','Half_Elf'].includes(Race)) {p.MANA++; p.MPoints++; p.MAXMANA=40;}
      if (['Mage','Cleric'].includes(Class1)) {p.MANA++; p.MPoints+=2; p.MAXMANA=50;}
      for (const k of stats) p[k] = clamp(p[k],5,18);
      p.AC += ({18:-4,17:-3,16:-2,15:-1,7:1,6:2,5:3})[p.Dex] || 0;
      // A reroll changes stats, not the starting sector.
      if (this.s.mode === 'roll' && this.s.p) {p.X=this.s.p.X; p.Y=this.s.p.Y;}
      this.s.p = p; this.s.mode = 'roll';
    }
    day() {
      const p=this.s.p;
      if (p.shield) {p.AC=p.ACBACK; p.shield=0;}
      if (p.Cloak) {
        p.ply=0; p.MANA=Math.max(0,p.MANA-3);
        if (p.MANA<3) {p.Cloak=0; this.say("You're out of MANA!");}
      } else p.ply++;
      if (p.HP<1) return this.die();
      // Source encounters occur before the day's food/move accounting.
      if (p.ply>1 && this.r(5,20)>p.Stealth) return this.encounter('monster');
      p.moves--;
      if (p.moves<1) {
        this.say('Sorry, you are out of time for today!', 'Play again soon!');
        if (p.Lev1<1) return this.end('The level 0 character was not saved.');
        this.s.savedCharacter=true;
        return this.end(`Character saved. Resume for a new ${this.s.config.moves}-move session.`);
      }
      p.Day++; p.Food=Math.max(0,p.Food-1);
      if (!p.Food) {p.HP-=2; this.say('You are very hungry! Need food!');}
      this.level(); this.main();
    }
    level() {
      const p=this.s.p;
      // One advancement per day, matching expcheck's first matching branch.
      if (p.Lev1>=32 || p.Exp1<=D.thresholds[p.Lev1]) return;
      p.Lev1++; p.MAXHP+=p.Lev1*4;
      if (['Fighter','Ranger','Rogue'].includes(p.Class1)) p.THAC0--;
      if (['Mage','Cleric'].includes(p.Class1)) {
        p.MPoints+=2+p.Lev1; p.MAXMANA+=p.Lev1*2; p.MANA+=p.Lev1*2;
      }
      if (p.Lev1%5===0) {
        const k=({Fighter:'Str',Rogue:'Dex',Thief:'Dex',Mage:'Int',Cleric:'Wis'})[p.Class1];
        if(k) p[k]=Math.min(19,p[k]+1);
      }
      this.say('Welcome to level '+p.Lev1+'.');
    }
    encounter(kind) {
      const p=this.s.p;
      if (kind==='dragon') this.s.enemy={name:'Dragon',hp:this.s.config.dragHP,ac:0,hit:5,damage:100,xp:10000000,treasure:2,bonus:this.s.config.dragGold,die:20,kind};
      else {
        const table=kind==='beast'?this.s.config.beasts:this.s.config.monsters;
        const count=kind==='beast'?this.s.config.beanumb:this.s.config.monnumb;
        const available=table.slice(0,count).filter(e=>p.X>=e.minX && p.Y>=e.minY);
        if (!available.length) {p.ply=0;this.say('No creatures inhabit this sector.');return this.day();}
        const e={...available[this.r(0,available.length-1)],kind};
        e.hp+=kind==='beast'?p.X/3:p.Y/3;
        e.hp=kind==='beast'?Math.max(20,e.hp):e.hp<0?10:e.hp;
        e.xp=Math.max(kind==='beast'?100:20,e.xp+p.X+p.Y);
        this.s.enemy=e;
      }
      this.s.mode='combat'; this.say('You are being attacked by a '+pretty(this.s.enemy.name)+'.');
    }
    treasure() {
      const p=this.s.p,e=this.s.enemy,n=this.r(1,6);
      if (e.treasure===1) {p.Food+=e.bonus+n; this.say(`You get ${e.bonus+n} days worth of food from the ${pretty(e.name)}.`);}
      if (e.treasure===2) {p.Gold+=e.bonus+n; this.say(`You find ${e.bonus+n} gold on the ${pretty(e.name)}.`);}
      if (e.treasure===3) {
        const t=this.r(1,3);
        if(t===1) {p.potion++;this.say('You found a potion on the monster!');}
        if(t===2) {const s=this.r(0,2);p.Sword+=s;this.say(s?`You found a +${s} sword!`:"You don't find anything on the monster.");}
        if(t===3) {p.AC--; if(p.shield)p.ACBACK--; this.say('You found some +1 leather!');}
      }
    }
    win(loot=true) {
      const p=this.s.p,e=this.s.enemy;
      this.say(`You have slain the ${pretty(e.name)}!`,`${e.xp} experience points rewarded!`);
      p.Exp1+=e.xp;
      if(loot) this.treasure();
      if(e.kind==='dragon') {this.s.won=true;this.s.savedCharacter=false;this.recordGuild('retired');return this.end("You have won!!!! You have slain the Dragon!!!! You go home\nand retire (while you're the richest man on earth....)\n                         The End");}
      p.ply=0; delete this.s.enemy; this.day();
    }
    combat(key) {
      const p=this.s.p,e=this.s.enemy;
      if (key==='*') {this.say('You cheater! You destroyed the '+pretty(e.name)+' by cheating!');return this.win();}
      if (key==='~') return this.die();
      if (key==='2') {
        if(e.kind==='dragon' || this.r(0,6)<3) {
          this.say('You got away!'); if(e.kind!=='dragon') {p.X+=p.Lev1;p.Y-=p.Lev1;}
          p.ply=0;delete this.s.enemy;return this.day();
        }
        return this.say('You failed to run away from a '+pretty(e.name)+'.');
      }
      if(key==='3') {this.s.mode='battlecast'; return;}
      if(key==='4' && p.Wand>0) {
        p.Wand--;
        if(e.kind==='dragon') {e.hp-=100;this.say('The Wand zaps the dragon with a blue bolt of electricity.'); if(e.hp<1)return this.win();}
        else {this.say('Ok. The '+pretty(e.name)+' is nothing but ashes.');return this.win(e.kind!=='beast');}
        return;
      }
      if(key==='5' && p.potion>0) {p.potion--;p.HP=Math.min(p.MAXHP,p.HP+this.r(0,6));return this.say('You feel better...');}
      if(key!=='1') return;
      const damage=this.r(0,p.Lev1+6)+Math.ceil(p.Str/2)+p.Sword;
      // Source rerolls nonpositive monster damage before each combat prompt.
      const minimum=Math.max(0,1-e.damage);
      const enemyDamage=e.damage+this.r(minimum,e.die);
      const pc=this.r(1,20),mc=this.r(1,20);
      // The recovered game treats a natural 1 as an automatic HIT. Retained.
      if(p.THAC0-e.ac<=pc || pc===1) {
        e.hp-=damage;this.say('You '+['hit','slice','wound','cut','impale'][this.r(0,4)]+` the ${pretty(e.name)} for ${damage} damage!`);
        if(e.hp<1)return this.win();
      } else this.say('You missed the '+pretty(e.name)+'.');
      if(e.hit-p.AC<=mc || mc===1) {p.HP-=enemyDamage;this.say(`The ${pretty(e.name)} hits you for ${enemyDamage} damage!`);if(p.HP<1)return this.die();}
      else this.say('The '+pretty(e.name)+' misses!');
    }
    cast(battle=false) {
      const p=this.s.p;
      if(!this.magicKind()) {this.say('Only Elves, Half-Elves, Mages, or Clerics may cast.');return battle?this.s.mode='combat':this.main();}
      this.s.mode=battle?'battlecast':'cast';
    }
    magicKind() {
      const p=this.s.p;
      if(p.Class1==='Mage' || p.Race==='Elf')return 'mage';
      if(p.Class1==='Cleric' || p.Race==='Half_Elf')return 'cleric';
      return null;
    }
    spell(key,battle) {
      const p=this.s.p,e=this.s.enemy,kind=this.magicKind();
      const done=()=>{if(battle){this.s.mode='combat';if(e.hp<1)this.win();}else this.main();};
      const need=(points,mana)=>{
        if(p.MPoints<points){this.say("You don't know that spell.");return false;}
        if(p.MANA<mana){this.say(`You don't have ${mana} MANA!`);return false;}
        return true;
      };
      if(key==='Q')return done();
      if(!kind){this.say('Only Elves, Half-Elves, Mages, or Clerics may cast.');return done();}
      if(kind==='mage') {
        if(!battle && key==='1' && need(5,3)) {p.Cloak=1-p.Cloak;p.ply=p.Cloak?0:1;this.say(p.Cloak?'You are Cloaked.':'You are no longer Cloaked.');return this.day();}
        if(!battle && key==='2' && need(8,40)) {this.s.mode='teleport';return;}
        if(battle && key==='1' && need(5,40)) {p.MANA-=40;e.hp-=30;this.say('Thunderbolt!');}
        if(battle && key==='2' && need(21,45)) {
          p.MANA-=45;if(!p.shield){p.ACBACK=p.AC;p.AC-=4;p.shield=1;}this.say('A magical shield protects you.');
        }
        if(battle && key==='3' && need(36,60)) {
          p.MANA-=60;this.say('Polymorph!');return this.encounter(this.r(1,6)>3?'beast':'monster');
        }
      } else {
        if(key==='1' && need(battle?5:4,0)) {
          if(p.HP>=p.MAXHP) {this.say("You don't need healing!");return done();}
          if(battle && this.r(1,20)>p.Wis) {p.MANA=Math.max(0,p.MANA-25);this.say('You tried, but failed.');return done();}
          this.s.mode='heal';this.s.healBattle=battle;return;
        }
        if(battle && key==='2' && need(21,40)) {
          p.MANA-=40;
          if(this.r(1,20)>p.Wis)this.say('You tried, but failed.');
          else {e.hit+=2;e.ac++;this.say('The '+pretty(e.name)+' is confused.');}
        }
      }
      done();
    }
    hunt() {
      const p=this.s.p;
      if(p.Food>99)return this.say("You can't carry anymore food!");
      const n=this.r(1,6),difficulty=this.r(5,19)+this.r(5,19)+this.r(5,19),food=this.r(1,6)+p.Lev1;
      if(n<3)return this.encounter('beast');
      if(n===3)this.say("You don't find any game!");
      else if(p.Stealth+p.Dex+p.Str>=difficulty){p.Food+=food;this.say('You got '+food+' days of food!');}
      else this.say('You saw an animal, but it ran away...');
      p.ply=0;this.day();
    }
    search() {
      const p=this.s.p,n=this.r(1,7),damage=this.r(1,6);
      if(n===1)this.say('You find....NOTHING!');
      if(n===2){p.HP-=damage;this.say('Oops! You accidentally discovered a pit trap (the hard way)!');if(p.HP<1)return this.die();return this.encounter('beast');}
      if(n===3){const gold=this.r(1,20);p.Gold+=gold;this.say('You have found '+gold+' pieces of gold!');}
      if(n===4){const food=this.r(1,5);p.Food+=food;this.say('You find a deserted campfire with '+food+' days of food.');}
      if(n===5 || n===6)return this.prompt(n===5?'foundHeal':'foundPoison','You have found a potion! Drink it (y/n)?');
      if(n===7){p.HP-=5;this.say('From out of nowhere, a pit opens up from under you!','You lose 5 hit points.');return this.day();}
      p.ply=0;this.day();
    }
    inquire() {
      const p=this.s.p,n=this.r(1,7);
      this.say('You look for the nearest town....');
      if(n===1){p.Gold+=50;this.say('You run into an old monk. He gives you 50 gold and last rites.');}
      if(n===2)return this.prompt('potion','A young man offers a magical potion to improve your fighting skills.\nPrice: 250 gold. Buy it (y/n)?');
      if(n===3)this.say('There is no town nearby!');
      if(n===4)return this.prompt('wand','An ancient man offers a magical wand, usable once, for 400 gold.\nDo you accept (y/n)?');
      if(n===5){
        if(p.Sword>8)this.say("You don't find anything interesting.");
        else {const bonus=this.r(1,7);this.s.offer={bonus,price:[0,100,300,600,950,1350,1900,3200][bonus]};return this.prompt('sword',`A blacksmith offers +${bonus} sword damage for ${this.s.offer.price} gold.\nDo you accept (y/n)?`);}
      }
      if(n===6)return this.prompt('use','A girl offers an energy potion, to carry for later, for 70 gold.\nDo you accept (y/n)?');
      if(n===7 && p.Gold>99){p.Gold-=50;this.say('Someone has pickpocketed 50 of your gold!!!');}
      else if(n===7)this.say("You don't find anything!");
      p.ply=0;this.day();
    }
    confirm(key) {
      if(!['Y','N'].includes(key))return;
      const yes=key==='Y',p=this.s.p,a=this.s.action;
      if(a==='new'){if(yes)this.create();else this.s.mode='title';return;}
      if(a==='origin'){if(yes){p.X=0;p.Y=0;}return this.main();}
      if(a==='suicide'){if(yes)return this.die();return this.main();}
      if(a==='quit'){
        if(!yes)return this.main();
        this.s.savedCharacter=p.Lev1>0;
        return this.end(p.Lev1>0?'Saving game... Character saved.':'The level 0 character was not saved.');
      }
      if(a==='notice'){this.s.mode=yes?'notice':'main';return;}
      if(a==='foundHeal' || a==='foundPoison'){
        if(yes){p.HP+=a==='foundHeal'?6:-4;this.say(a==='foundHeal'?'It was a healing potion! You feel restored physically!':"It burns its way down! You scream in horrible agony!");p.ply=0;}
        return this.day();
      }
      if(a==='use' && this.s.question.startsWith('You have')){
        if(!yes)return this.main();
        const max=this.r(4,20);p.HP+=this.r(1,max);p.potion--;this.say('You have '+p.potion+' potion(s) left.');return this.day();
      }
      if(yes){
        const price=({potion:250,wand:400,use:70,sword:this.s.offer?.price})[a];
        if(p.Gold<price)this.say("You don't have the gold for that.");
        else {p.Gold-=price;if(a==='potion')p.THAC0--;if(a==='wand')p.Wand++;if(a==='use')p.potion++;if(a==='sword')p.Sword+=this.s.offer.bonus;this.say('A pleasure doing business with you!');}
      }
      if(!(a==='use'))p.ply=0;
      this.day();
    }
    end(message){this.say(message);this.s.mode='ended';delete this.s.enemy;}
    recordGuild(outcome){
      const p=this.s.p;
      if(p && p.Lev1>this.s.config.levhigh){
        this.s.guild.push({name:p.Name,level:p.Lev1,xp:p.Exp1,outcome});
        this.s.guild=this.s.guild.slice(-500);
        this.say('You have made the Guild of the Adventurous!');
      }
    }
    die(){this.s.savedCharacter=false;this.say('Your adventure has ended.');if(this.s.p){this.s.p.HP=0;this.recordGuild('died');}this.s.mode='ended';delete this.s.enemy;}
    input(raw) {
      const key=String(raw).trim().toUpperCase(),s=this.s,p=s.p;
      switch(s.mode){
        case 'title':case 'ended':
          if(key==='N'){if(p && s.mode==='title')this.prompt('new','Start a new character and replace your local checkpoint (y/n)?');else this.create();}
          if(key==='R' && p && (s.mode==='title' || s.savedCharacter)){if(s.savedCharacter){p.moves=s.config.moves;s.savedCharacter=false;p.ply=0;s.won=false;this.main();}else this.main();}
          break;
        case 'name':case 'rename': {
          if(!/^[A-Z0-9 _'-]{1,24}$/.test(key)){this.say('Use 1–24 letters, numbers, spaces, apostrophes, or hyphens.');break;}
          if(s.mode==='rename'){p.Name=key;this.main();}else{s.draft.Name=key;s.mode='race';} break;
        }
        case 'race':if(D.races[Number(key)-1]){s.draft.Race=D.races[Number(key)-1];s.mode='class';}break;
        case 'class':if(D.classes[Number(key)-1]){s.draft.Class1=D.classes[Number(key)-1];this.roll();}break;
        case 'roll':if(key==='Y')this.day();if(key==='N')this.roll();break;
        case 'confirm':this.confirm(key);break;
        case 'character':this.main();break;
        case 'settings':
          if(key==='0')this.main();if(key==='1')s.mode='rename';if(key==='2')this.say('BBS passwords are not needed for local single-player play.');
          if(key==='3'){s.expert=!s.expert;this.main();}if(key==='4'){s.mono=!s.mono;this.main();}break;
        case 'notice':s.notice=p.Name+': '+String(raw).slice(0,61);this.main();break;
        case 'combat':this.combat(key);break;
        case 'cast':this.spell(key,false);break;
        case 'battlecast':this.spell(key,true);break;
        case 'teleport':
          if(key==='Q')this.main();
          if(key==='1'||key==='2'){const sign=key==='1'?1:-1;p.X+=sign*this.r(1,150);p.Y+=sign*this.r(1,150);p.MANA-=40;this.say('You find yourself in surroundings anew!');this.day();}break;
        case 'heal': {
          if(key==='Q'){s.mode=s.healBattle?'combat':'main';break;}
          if(!/^\d+$/.test(key) || Number(key)>p.MANA){this.say('Enter a whole, nonnegative amount no greater than your mana.');break;}
          const amount=Number(key);p.MANA-=amount;p.HP=Math.min(p.MAXHP,p.HP+amount);s.mode=s.healBattle?'combat':'main';break;
        }
        case 'main':this.command(key);break;
      }
    }
    command(key) {
      const p=this.s.p,s=this.s;
      const moves={'1':[-1,-1],'2':[0,-1],'3':[1,-1],'4':[-1,0],'6':[1,0],'7':[-1,1],'8':[0,1],'9':[1,1]};
      if(moves[key]){const [dx,dy]=moves[key],distance=dx&&dy?p.Lev1+1:p.Lev1*2+1;p.X+=dx*distance;p.Y+=dy*distance;return this.day();}
      switch(key){
        case 'H':return this.hunt();case 'S':return this.search();case 'I':return this.inquire();
        case 'C':s.mode='character';return;case 'X':s.mode='settings';return;
        case 'P':return this.say(`Alive characters on this device: ${p.Name} (level ${p.Lev1}).`, 'This edition is single-player.');
        case 'Y':case 'W':return this.say('This BBS service is unavailable in local single-player play.');
        case 'N':return this.prompt('notice','Post a one-line notice on this device (y/n)?');
        case 'U':if(!p.potion)return this.say("You don't have anything you can use!");return this.prompt('use',`You have ${p.potion} potion(s). Quaff one (y/n)?`);
        case 'M':return this.prompt('origin','Do you want to go to sector 0,0 (y/N)?');
        case 'E':if(p.X===0&&p.Y===0)return this.encounter('dragon');break;
        case 'F':return this.encounter('monster');case '0':return this.cast();
        case '5':
          this.say(p.HP>=p.MAXHP?'You are all rested up physically!':'Ok. You rest for a day.');p.HP=Math.min(p.MAXHP,p.HP+p.Con);
          if(p.MANA>=0){p.MANA=Math.min(p.MAXMANA,p.MANA+p.Con);this.say('You feel mentally better!');}return this.day();
        case '?':s.expert=false;return;
        case 'Q':return this.prompt('quit',p.Lev1<1?"Characters which are at level 0 won't be saved.\nDo you still want to quit (y/n)?":'Do you really want to save and quit (y/n)?');
        case 'K':return this.prompt('suicide','Commit suicide (y/n)?');
        case '~':p.moves-=5;return;case '@':p.moves+=5;return;
      }
      this.say('Command not understood. Please check spelling or rephrase.');
    }
    view() {
      const s=this.s,p=s.p,m=s.mode;
      let text='',prompt='>',textInput=false,keys=[];
      const status=()=>`You are at sector (${p.X},${p.Y})${p.Cloak?' — You are Cloaked.':''}\n`+
        `  Hit Points: ${p.HP}(${p.MAXHP})  Armor Class: ${p.AC}${p.MANA>=0?'  Mana: '+p.MANA:''}\n`+
        `  Str: ${p.Str} Int: ${p.Int} Wis: ${p.Wis} Con: ${p.Con} Dex: ${p.Dex} Chr: ${p.Chr}\n`+
        `  Gold: ${p.Gold}  Day: ${p.Day}  Level: ${p.Lev1}  Food: ${p.Food}\n`;
      const character=()=>`${p.Name}'s Stats\nRace: ${pretty(p.Race)}  Class: ${p.Class1}\n`+stats.map(k=>`${({Str:'Strength',Int:'Intelligence',Wis:'Wisdom',Dex:'Dexterity',Con:'Constitution',Chr:'Charisma'})[k]}: ${p[k]}`).join('\n')+`\nArmor Class: ${p.AC}\nHit Points: ${p.HP}(${p.MAXHP})`;
      if(m==='title'){text=D.intro+'\n\nN) New adventure';keys=['N'];if(p){text+='    R) Resume checkpoint';keys.push('R');}prompt='Dare ye enter?';}
      if(m==='name'){text='Enter your character name:';prompt='Name';textInput=true;}
      if(m==='race'||m==='class'){text=`Choose your ${m}:\n\n`+(m==='race'?D.races:D.classes).map((v,i)=>`${i+1}) ${pretty(v)}`).join('\n');keys=['1','2','3','4','5','6'];}
      if(m==='roll'){text=character();prompt='Are these stats ok (y/n)?';keys=['Y','N'];}
      if(m==='main'){
        text=(s.notice?s.notice+'\n\n':'')+status();
        if(!s.expert)text+='---------------------------------------------------------------------\n'+
          '    H)unt               S)earch Area\n    I)nquire            C) Info on Character\n'+
          '    P)layers            U)se Object\n    X) Change Settings  M)ove\n    5) Rest             0) Cast\n'+
          '    ?) Help             Q) Save/Exit\n    K) Suicide!         Y) Chat Request\n    N)otice             W)rite Message\n'+
          (p.X===0&&p.Y===0?"    E) Enter Dragon's Lair\n":'')+'\n       Use numeric keypad numbers to move.\n';
        else text+='\n(C,H,I,K,M,N,S,P,Q,U,W,X,Y,0,1,2,3,4,5,6,7,8,9,?)';
        keys=['H','S','I','C','5','0','U','M','F','X','Q'];
      }
      if(m==='confirm'){text=p&&s.action!=='new'?status()+'\n':'';text+=s.question;keys=['Y','N'];}
      if(m==='character'){text=character()+`\nLevel: ${p.Lev1}  Experience: ${p.Exp1}\nLocation: (${p.X},${p.Y})\n\nItems Carried:\n${p.Wand} wand(s)\n${p.potion} potion(s)\nA +${p.Sword} Sword`;prompt='Hit return to continue';keys=['Enter'];}
      if(m==='settings'){text='Which one to change (0 to exit)?\n\n1) Name\n2) Password (BBS only)\n3) Expert Mode\n4) Graphics Mode (white / cyan text)';keys=['0','1','2','3','4'];}
      if(m==='rename'){text='Enter a new name:';prompt='Name';textInput=true;}
      if(m==='notice'){text='Type a one-line notice. This is saved only on this device.';prompt='Notice';textInput=true;}
      if(m==='combat'){const e=s.enemy;text=`You are being attacked by a ${pretty(e.name)}\n\nYou have ${p.HP} hit point(s) left.\n\n1) Attack ${pretty(e.name)}\n2) Flee\n3) Cast`+(p.Wand?'\n4) Zap Wand':'')+(p.potion?'\n5) Quaff Healing Potion':'');keys=['1','2','3',...(p.Wand?['4']:[]),...(p.potion?['5']:[])];}
      if(m==='cast'||m==='battlecast'){
        const battle=m==='battlecast',kind=this.magicKind();text=`Mana: ${p.MANA}   Magic points: ${p.MPoints}\n\n`;
        const spells=kind==='mage'?(battle?[[5,'Thunderbolt (40 mana)'],[21,'Shield (45 mana)'],[36,'Polymorph (60 mana)']]:[[5,'Cloak of Hiding (toggle; 3 mana/day)'],[8,'Random Teleport (40 mana)']]):kind==='cleric'?(battle?[[5,'Heal (1 mana/hit point)'],[21,'Confuse (40 mana)']]:[[4,'Heal (1 mana/hit point)']]):[];
        keys=[];spells.forEach(([n,label],i)=>{if(p.MPoints>=n){text+=`${i+1}) ${label}\n`;keys.push(String(i+1));}});
        if(!keys.length)text+="You don't know any spells for this situation.\n";text+='\nQ) Quit';keys.push('Q');
      }
      if(m==='heal'){text=`Cost: 1 mana per hit point.\nYou need ${p.MAXHP-p.HP} hit points to heal totally.\nYou have ${p.MANA} mana and ${p.HP} hit points.\nQ) Cancel`;prompt='How much mana do you want to use?';textInput=true;}
      if(m==='teleport'){text='This takes 40 mana.\n\n1) Northeast\n2) Southwest\nQ) Cancel';keys=['1','2','Q'];}
      if(m==='ended'){text=(s.won?'THE END':'Leaving MythLegend...')+'\n\nN) New adventure'+(s.savedCharacter?'    R) Resume saved character':'');keys=s.savedCharacter?['N','R']:['N'];}
      return {text,prompt,textInput,keys,log:s.log.slice(-6).join('\n'),mode:m};
    }
  }
  g.MythGame=MythGame;
  if(typeof module!=='undefined')module.exports=MythGame;
})(globalThis);
