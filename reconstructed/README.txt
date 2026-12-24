MYTHLEGEND RECONSTRUCTED 0.1118 — BROWSER EDITION

FIRST USE AND FIXED WORLD RULES (0.1109)
Before registering players, set up the world name/operator, map seed, starting
bounds, optional rules, creature lists and shops. Stealth growth and armor
protection default OFF. Both can be enabled during setup. Create world and lock settings fixes these choices
for that world. Settings/lists described as editable below can be edited
DURING FIRST-USE SETUP, not after creation. Existing worlds preserve their
saved choices and become locked; they are not reset by this update.

COMPLETE RESET: Game setup -> Complete reset — erase this world.
B downloads a backup; save that file. Only then is Y enabled to confirm.
ALL accounts, characters, Guild, history, messages, map and settings in the
ACTIVE world are erased. Setup starts again with defaults. Downloaded backup
files and unrelated browser data are NOT deleted. N cancels without changes.
Map rebuild and account-only reset keep the world's locked rules. Complete
reset is the way back to first-use rule selection. A restored backup brings
back that world's own accounts/Guild/history and locked rule choices.

Only one world is active in this browser storage at a time. Each backup is a
separate world snapshot; restoring replaces the active world, never merges
Guilds or accounts. Future server setup/reset belongs to each world operator.
World saves now use schema 3; older backups migrate on restore. Refresh ALL
game tabs: older clients reject the new schema rather than changing its rules.

Based on the original MythLegend game by Mark Fox / Foxware.
Copyright (c) 1989, 1990 Mark Fox / Foxware.
Author-authorized browser adaptation/reconstruction, copyright (c) 2026
Mark Fox / Foxware. Free personal play and unchanged sharing only.
No commercial use or unauthorized modifications. Retain credit and LICENSE.txt.
This is not the recovered original MythLegend 1.0 from 1990.

START / LOCAL MULTIPLAYER
Extract the COMPLETE ZIP and open index.html in current Chrome, Edge or
Firefox. No installation, emulator or game server is required. Create a
local player login using a game-only password, then create a character,
follow Classic's name and numbered race/class prompts in the shared Original
world,
and accept/reroll prompts. The map appears only after accepting statistics.
Surviving level-0 characters also save in this reconstructed edition.

Other players may log in in additional tabs OR windows of the SAME browser
profile at the SAME address. A character has only one controlling tab.
Different characters can explore concurrently and exchange messages.
Two people on one computer still share the keyboard/mouse. Different
computers, browsers, profiles and private windows have separate worlds.
Sharing a hosted link does NOT create internet multiplayer; a server is
needed for that. The local adapter serializes writes with Web Locks and
updates other tabs after each action. Browsers without Web Locks/Web Crypto
show an error instead of risking conflicting or unprotected saves.

SCREEN / COMMANDS
17 columns by 17 rows; @ stays centered. Stats above, two command columns
right, descriptions/messages below. On a narrow phone screen the menu stacks.
ASCII makes all game-screen text white; ANSI adds terrain/text colors.
ANSI retains the same text symbols. Outdoor roads (#) are light gray for
visibility rather than the documented black; interior walls (#) are white.
Use the command field or keyboard command keys. Gameplay choices are plain
BBS text; there are no mouse buttons inside the active play area.
Arrow keys also move from anywhere on the game screen; Home/End/PageUp/
PageDown provide diagonals. No click in the command field is needed.
7 NW, 8 N, 9 NE, 4 W, 6 E, 1 SW, 2 S, 3 SE. 5 REST.
H Hunt (outside); S Search; I Inquire/catalog; C your Character; U potion;
0 Cast; E Enter/use door/stairs; Q Save/logout; K End character (confirmation).
P Players; W/Y nearby mail; A player attacks; ? Guide; N Notice.
X Change Settings opens the original-style character options: name, local
password, Expert Mode and Graphics Mode. World settings stays a separate
operator panel. M opens movement help. Y is nearby player contact rather
than a modem/BBS operator chat request.
M explains movement; the Classic teleport-to-origin shortcut is replaced
by entering the generated Dragon Fortress. Classic cheats are disabled.

WORLD / INTERIORS
World layouts are newly reconstructed, not recovered 1990 maps. A saved
seed produces coherent terrain regions, a river, connected roads, three
cities, three dungeon entrances, and the Dragon Fortress. The 80x64 world
has 5,120 sectors, a chosen geometry for the documented sector count.
Random starts are passable and connected to the settlement/entrance network.
Water and mountains block movement; diagonal corner cutting is prevented.
Each movement keypress moves one square and uses one turn, at every level,
both outdoors and inside. Diagonal steps change X and Y by one each and
still use one turn. Blocked terrain and diagonal corners remain impassable.

World symbols: space plains, & forest, ~ marsh/scrub, = desert, # road,
. water, ^ mountains, C city, D dungeon/cave, F dragon fortress, @ player.
Stand on an entrance and E to enter. Cities use # walls, ^ shop/inn,
C castle (in the recovered specification), and O as this build's exit marker.
Stand on a building and E to enter. Shops have | counters and B keepers.
Find the O exit, stand on it, and E to leave.
Dungeons have # walls, O open door/exit, C closed door, L locked door,
i items/keys/rope, $ gold, and hidden traps. E opens a nearby closed/locked
door; locked doors consume a key. < and > are reconstructed stair symbols;
stand on them and E. There are three generated floors per dungeon.
Collected treasure, supplies, traps and opened doors persist in the shared world.
Existing original spells and monster combat remain available.

ORIGINAL RULES / MONSTERS
All characters share one Original-rules world and the same living Guild.
Easy/Moderate presets and separate difficulty realms have been removed.
Character Challenge Rating describes the accepted roll; it does not change
encounter frequency, XP or access to other players.
The original chance compares a random integer 5..20 against Stealth after
eligible game actions. Cloak suppresses it while active.
City rate defaults to 10% OF outside chance: outside 40% -> city 4%.
Dungeon rate defaults to 100% of outside chance. Both are editable.
No random encounters inside shops/inns, or merely because time passes.
City and dungeon lists are separate and editable in World settings.
New city creatures/stats are reconstructed: Rat, Raccoon, Monkey, Bandit.
Dog combat stats and the selected dungeon monsters come from v0.95.

ORIGINAL COORDINATE SCALING
Monster HP = base HP + Y/3; if negative, reset to 10.
Beast HP = max(20, base HP + X/3).
XP = base XP + X + Y, minimum 20 for monsters and 100 for beasts.
Minimum X/Y creature-file values also govern which creatures can appear.
Interior encounters use the entrance's OUTSIDE world coordinates, not
room tile positions, for HP and XP. Dungeon creature eligibility follows
the documented placement-difficulty concept: floor 1 admits level 1–2
entries, floor 2 level 1–4, floor 3 level 1–6, instead of outdoor minimum
X/Y restrictions. This floor selection rule is a reconstruction choice.
Monsters generally gain HP farther north; beasts generally gain HP farther
east. This does NOT mean every step north/east is harder or south/west is
easier: creature selection, minimum HP, eligibility and the negative-HP
reset create exceptions. XP uses addition (base XP + X + Y), not division. These may have been
intentional original rules, not confirmed bugs. Snake is 1 base HP / 600 XP
but at least 20 encounter HP. There is no automatic character-level scaling.

SHOPS / INQUIRE
Shop and Inquire stock share an editable item catalog. Inquire is a traveling
seller, rolling an integer 10–40% markup per item by default (adjustable).
Prices are shown before purchase and remain fixed for that offer. Shops use the recovered sword prices, 70-gold healing
potion, 400-gold wand and 250-gold fighting potion as base prices.
The standard food pack supplies 10 food for 5 gold everywhere, including
the traveling Inquire merchant. Other items retain the traveling markup. Existing untouched 5-food/10-gold packs upgrade on load;
custom food items and prices are preserved.
Shops and traveling Inquire merchants buy 10 food for 3 gold. Other owned
items sell at about 70% of their shop value, rounded down to whole gold.
Unused healing potions, wands, keys, rope, and equipped sword/armor bonuses
can be sold. Selling a sword or armor removes its entire equipped bonus.
Already-used stat potions are not stored items. Each trade uses one turn.
Food packs, keys, rope and armor prices are reconstructed. New armor uses
power-squared pricing initially (+1 150, +2 600), editable in the catalog.
Buying a sword or armor upgrades to its stated bonus; equal/weaker purchases
are rejected. Original loot bonuses remain additive. Buying uses one turn.

PAID INNS — MEALS INCLUDED
Default fee: 20 gold PER VISIT, adjustable. Pay after entering an inn.
Your PAID stay includes meals and repeat resting without consuming carried
food. Each rest uses normal Constitution-based HP/mana recovery and a normal
game turn. No real-time clocks, subscriptions, expiry or automatic debts.
Protection lasts while you remain inside, including while logged out.
Leave through O to end the paid stay. Returning requires a new payment.
With PvP off, meals and safe active recovery still make inns useful.

TURN COUNTERS / GUILD / HISTORY
Food costs 1 per outdoor world turn and 0.1 per city/dungeon turn,
including shops and unpaid inns. Paid inn stays still include meals.
Food is kept to tenths; hunger damage applies when food reaches zero.
The food display rounds down to whole units; the fraction is still stored
and used for consumption, rewards, purchases, sales and saved games.
Hunting, food loot from monsters/beasts, and food found while searching
award twice their previous food amounts. Other rewards and encounter odds
are unchanged. Food quantities are described as food, not days of food.
Individual combat rounds and free menus still do not use food.

Every character has its own independent total turns, game Day, combat-round
counter and turns remaining. Other players do not advance your food/day.
Default allowance: 9,999 turns per SESSION. It resets only on login after
exhaustion, not every logout; no real-world calendar is used in this build.
Menus, messages, reading and blocked moves do not cost a game turn.
Movement, rest, shop purchases, entering/leaving and ordinary world actions
do. Combat rounds are counted separately; initiating PvP costs one world turn.
Original monster encounters account for a turn when the fight resolves.
Guild shows LIVING characters in the shared world, with level, XP and TOTAL TURNS.
Player record separately keeps ended characters, turns, combat rounds and
outcomes. Guild now shows starting/current stats for living characters, as requested.

NEARBY MESSAGES
Recipients must be within one square (diagonals included), on the same map
in the shared world, when a message is sent. No turn cost. Online tabs get
an unread count, a BBS-style message notice and a tab-title notification.
Offline players see mail on next login. Received messages stay readable
after either character moves away. Mail belongs to the recipient CHARACTER,
not a replacement character on the same login. Death clears the inbox.
Like the recovered To_<character> file, one pending message is retained;
sending another replaces it. Use up to ten lines of 60 characters each.
Waiting mail and its text appear above your stats when you return to the
main game screen. Read offers A) Again, D) Delete, R) Reply, Q) Quit.
Reading does not remove it; delete it when no longer needed. Reply still
requires the sending character to be within the agreed one-square range.
There are no OS notifications or sounds.

OPTIONAL PVP
PvP is OFF by default; World settings enables it. Confirm each attack.
Target must be within one square on the same map, alive and free
of monster/player combat. Paid protected inn occupants cannot attack or be
attacked. Cities alone do not grant paid-inn protection.
Online players take alternating combat actions. Offline opponents defend
automatically; when at or below one-third HP they attempt escape. Ordinary
flee success is the original 3-in-7 chance. Failed PvP escape uses that turn.
Use attack/flee/potion/wand or the offered battle spell shortcuts. Polymorph
does not transform other player characters. PvP wand damage is 100 (the
original dragon effect), not an instant monster kill. Opponent HP/attributes
are hidden, including in damage messages. No XP is awarded for player kills.
The survivor receives all transferable gold, food, weapon/armor bonuses,
wands, potions, keys and rope. The dead character goes into player history.
Closing a tab does not undo combat. A logged-in opponent can resolve the
disconnected player's automatic turn using the displayed 1 key.

After successful escape the character retreats to reachable nearby terrain.
An OFFLINE escapee can automatically take normal rest turns using food and
remaining allowance (optional setting). No random encounters are rolled in
that brief recovery sequence. No elapsed-time healing occurs. Escape grants
protection until the next game action to prevent repeated immediate attacks.
An ONLINE escapee controls their own subsequent rest.

WORLD SETTINGS / ADD-ONS
Toggle cities, dungeons, shops, inns, inn protection, PvP, nearby messages,
editable encounter overrides, offline escape rest, optional Stealth growth
and optional armor damage reduction. PvP is a WORLD setting, not an individual
character opt-in/out.
Disabling interiors does not strand someone already inside: exits work.
Everyone uses the Original encounter baseline; there is no difficulty selector.
Settings changes after characters exist mark their records Custom. Keep
those records separate from standard comparisons. Finish PvP fights first.
Monster/beast/city/dungeon files use the original 12-column text format.
Shop items use plain-text rows: id kind amount price shop name. The editor can
export/import settings files. Local operators, not remote players, control
these settings; everyone sharing this browser can access the operator panel.

SAVING / PRIVACY / BACKUPS
Every action saves the shared world atomically. Use Backup world regularly.
It includes accounts (salted password hashes), characters, maps, history,
mail, settings and suspended fights. Keep backups private. Restore validates
data, asks before replacement and requires other players to log out.
Passwords use PBKDF2-SHA256 with per-account random salts, but browser owners
can inspect/edit local data. These are convenience logins, not server security.
Classic's save key is separate and is never migrated or overwritten.
All GitHub Pages paths under the same hostname share a browser origin, so
this edition uses its own namespaced storage and backup format.

ACCURACY / STATUS
This is an initial author playtest, not an exact restoration. Generated maps,
local accounts, nearby message range, character ratings, city creatures,
inn fees, PvP defense/loot and safety rules are reconstruction decisions.
The preserved Classic engine supplies the original character/combat systems.
The recovered Map.txt supplies map symbols and intended interior types.
No player-built fortress/resource-gathering expansion is included.
Choose edition links Classic and the local Reconstructed build. A public
Reconstructed website is not implied by this offline package.

LICENSE
Read LICENSE.txt and the in-game License & credits. Free personal play and
unchanged sharing; no commercial use, advertising, fees or unauthorized
modifications. All copies/hosted editions must retain Mark Fox's original
1989/1990 credit and supplied notices. Separately identified components
retain their own terms. The browser runtime is not bundled.

AUTHOR-REQUESTED PRESENTATION AND STARTS (DECEMBER 16, 2026)
The frame reuses Classic's presentation stylesheet, cyan prose and amber
messages. Login, generation, gameplay and death retain the same outer frame.
Combat and recent action messages sit to the right of the 17x17 map. The
terminal fits the available viewport height, scaling down only when needed
so the command prompt stays on screen rather than below a game scrollbar.
After death the map and old stat panel disappear, as in Classic.

Stealth is now visible on the main stat line, rolled-stat approval screen,
and C) Info on Character. New Reconstructed characters now roll an integer
3..15 before adding the racial bonus (Human 0,
Half-Elf 5, Elf 7, Dwarf 2, Gnome 3, Halfling 4), capped at 18.
Class and Dexterity do not modify Stealth. It contributes to hunting along
with Strength and Dexterity and reduces random encounter probability.

Game setup has minimum/maximum starting X and Y, default -30..+10 inclusive on both axes.
New characters start on reachable passable terrain inside those bounds;
rerolling does not move the start. Existing characters are not relocated.
New worlds have signed coordinates. Old saved maps retain their original
coordinate origin; only the portion of the bounds available in that old
map can be used. Bounds with no connected passable land are rejected.
Original coordinate-based monster HP and experience rules remain in force.

Combat shows cyan status and keyboard-labeled choices beside amber results
that update in place, following the original ANSI presentation. The choices also work with the keyboard; there are no duplicate
bare-number buttons beneath them.

Action history remains in the right-hand column on returning to exploration
after combat. Terrain descriptions below the map are white in both modes.

Each new monster, beast, dragon or player battle clears earlier action text.
The latest player/enemy exchange replaces the previous exchange. Victory,
XP and treasure replace the exchange when combat ends. That summary stays
until the next gameplay action. Polymorph remains the same encounter.

Individual battle rounds do not consume food, game days or world turns.
Normal world-turn accounting resumes after victory or successful escape.
Hunger warnings are not displayed in the active battle action panel,
including warnings retained in a checkpoint from an earlier build.

Choosing N) New adventure clears the prior character and messages before
the name prompt. Past character records remain in Player record.

Battle results remain visible after combat until the next exploration
command. Hunt, Move, Rest and other commands replace the previous result
text; actions within a battle replace the visible exchange instead of
accumulating a scrolling history.

CLASSIC WORDING
Unchanged play uses Classic wording wherever possible: resting, fully rested
and mental recovery, hunger, cloak mana exhaustion, failed/successful escape,
teleport arrival, quit confirmation and saving. Rest directly reuses Classic
code, including its text. Reconstructed-only shops, inns, terrain, multiplayer
and session behavior retain explanations accurate to those added features.
Level-0 characters still save here; the original discard warning is not used.

PLAIN-TEXT EDITABLE FILES
Game setup now edits shop stock as text, alongside the original creature
rows. No JSON syntax is needed for editable game rules or catalogs.

Shop row format (one item per line):
  id kind amount price shop name
Example:
  potion potion 1 70 magical Healing potion
  sword2 sword 2 300 blacksmith Sword +2

The first five columns are space-separated tokens. Everything after the
shop column is the displayed name, which may contain spaces. IDs must be
unique and use letters, numbers, hyphens or underscores. Amount and price
are positive whole numbers. Kinds: food, key, rope, potion, wand, skill,
sword, armor, stealth, strength. Shops: general, magical, blacksmith. Price is the shop price;
Inquire adds its configured markup. Shop files allow # comment lines.

Each creature list and the shop list has an Export .txt button and a Load
.txt control. Loading a list fills its editor; review it and click Save
world settings to apply. Creature row columns remain unchanged.

Export settings text downloads the COMPLETE rules and all five catalogs
as MythLegend-Reconstructed-settings.txt. Import settings text file reads
that complete file and applies validated settings. Its sections are:
  [settings]  -- numeric key/value lines, e.g. moves 9999
  [features]  -- feature key and on/off, e.g. pvp off
  [monsters], [beasts], [cityMonsters], [dungeonMonsters]
  [items]     -- shop rows as above
Keep every exported section and setting. Blank lines and lines starting
with # are ignored. Bad values, unknown or duplicate settings/sections,
duplicate item IDs and incomplete files are rejected without saving them.

The ZIP includes world-settings.txt and shop-items.txt as default examples.
Edit a copy in Notepad, then import it through Game setup; merely changing
a file on disk does not alter a world already saved in your browser.
Export your current settings first to preserve your existing custom rules.
The map seed is a separate map-generation control, not a rule-file field;
importing settings does not regenerate terrain or move existing characters.

Saved games, browser storage and Backup world / Restore world remain JSON.
Old world backups still load normally. Earlier JSON settings exports are
not imported by the new text-file control; use a world backup to retain
an older world's rules, then export its settings in the new text format.

AUTHOR-REQUESTED STEALTH RULES
These are Reconstructed changes; preserved Classic 0.95 remains unchanged.
New characters and rerolls use Stealth 3..15 BEFORE race bonuses, capped at
18 afterward. The minimum final values are Human 3, Half-Elf 8, Elf 10,
Dwarf 5, Gnome 6 and Halfling 7. Existing characters keep their saved rolls.

Game setup includes an OPTIONAL Stealth +1 every 3 levels switch, ON by
default for fresh worlds and default settings. In the plain-text settings [features] section it is:
  stealthProgression on
Change on to off, or uncheck the box to disable it for the whole world. When enabled,
a character gains +1 Stealth upon newly reaching level 3, 6, 9, 12, etc.,
up to the existing maximum of 18. No bonus is given merely by enabling the
rule, reloading, or reaching a level that is not divisible by three.
Past milestones are not backdated. Turning it off stops future bonuses;
previously earned Stealth remains. Changing this rule with existing
characters marks their records Custom, like other world-rule edits.
Older backups and text exports lacking the switch load with it off.
Other attributes retain Classic progression; no new training/potions for
attribute increases have been added as part of this Stealth change.

OPTIONAL ARMOR DAMAGE REDUCTION
Game setup has an Armor reduces physical damage by its bonus switch,
ON by default for fresh worlds/default settings. The plain-text field is:
  armorDamageReduction on
Disable it with off, or uncheck the world-setting box.

When enabled, actual armor bonuses from purchases and original armor loot
subtract one damage per bonus from successful physical hits. A hit always
inflicts at least 1 damage; a miss still inflicts none. Example: 7 physical
damage against +2 armor becomes 5; against +10 armor it becomes 1.
Armor retains its existing AC benefit, so this is an additional protection.
The rule applies to monster, beast and dragon physical hits and player
weapon attacks. Dexterity and the temporary Shield spell do NOT contribute
to damage reduction. Spells, wands, hunger and traps are unchanged.
C) Info on Character shows the protection amount when the rule is enabled.
Battle messages report the actual reduced damage. The PvP combat panel omits opponent statistics; the Guild now exposes
starting/current character statistics as requested. Old saves/settings default this optional rule
to off, and changing it with existing characters marks records Custom.
Classic 0.95 retains its original combat rules.

STEALTH POTION
Magical shops sell Stealth potion +1 for 500–700 gold by default. Traveling
Inquire uses its stat-potion markup (10–50% -> 550–750 gold). It is consumed when
purchased, like the fighting-skill potion, and permanently adds 1 Stealth,
up to 18. At maximum Stealth the purchase is refused without gold or turn
cost. A successful purchase costs the normal purchase turn. Price and stock
remain editable. Text catalog example:
  stealth-potion stealth 1 500 magical Stealth potion +1
The new kind is stealth. Existing worlds receive the new catalog row once,
without replacing custom entries or prices; later deletion is respected.
A full 200-row custom catalog is preserved; add/replace its row manually.
Adding stock to an older world with existing characters marks it Custom.

CHARACTER CHALLENGE RATING AND GUILD STATISTICS
The accepted roll records all six attributes plus Stealth, starting maximum
HP and AC, race and class AFTER all race/class bonuses and caps. Rerolling
updates the preview. Once accepted, the record stays fixed despite leveling,
training, potions, equipment changes, wounds or renaming.

ANSI colors: Favorable GREEN, Typical YELLOW, Challenging ORANGE, and Most
Challenging RED. These appear with rolled stats during character generation,
in Guild and alongside historical records. ASCII remains white; the full
rating words remain visible so color is never the only indicator.

Guild entries expand to show each of the seven attributes, HP, AC and the
attribute total side by side: accepted roll versus current values. HP shows
current / maximum. This intentionally makes living characters' stats visible
in Guild, superseding the earlier plan to keep all other-player stats private.
The combat panel itself still omits an opponent's HP and damage amounts.

For older living characters, starting values were not saved. Their accepted
roll and rating show Not recorded; current stats remain available. No initial
values are guessed from current stats. An older unaccepted roll can be
recorded at acceptance. New characters retain their baseline in Player record
when their adventure ends. Records for older ended characters remain unrated.

Rating version 1 weights: Stealth 35%, maximum HP 25%, Strength 20%,
Constitution 15%, starting AC 5%. For actual Cleric magic users, 5% moves from
Constitution to Wisdom. Intelligence and Charisma remain in the displayed raw
total but do not increase the strength estimate, matching their limited use
in the recovered rules. Stronger rolls get a higher strength estimate.

Labels use class-specific quartiles calibrated from 36,000 legal rolls per
class, equally split across the six races, using Stealth 3..15 before racial
bonuses. Top quarter: Favorable; next: Typical; next: Challenging; bottom:
Most Challenging. Equal boundary scores receive the harder adjacent label.
This is a descriptive estimate, not a proof of equal challenge. Map location,
player decisions and optional rules also matter. It does NOT alter combat,
encounter chance, progression or XP. Proposed challenge XP bonuses are NOT
implemented. Everyone now shares the Original-rules world; difficulty realms are removed.

HISTORICAL STAT COMPARISONS
Player record now includes expandable accepted/final stat comparisons and
the same colored Character Challenge Rating used in Guild and creation.
Newly ended characters preserve their final attributes, HP and AC separately
from the original accepted roll. Final values do not change when the player
creates another character. Older records show Not recorded where accepted
or final values were not saved; those values are never guessed.

RANDOM INQUIRE OFFERS
Each time you open I)nquire, each item's markup is rolled independently as
a whole percentage within the configured inclusive range, default 10–40%.
The quoted price is rounded UP to whole gold and is always above the shop
price. Displaying, refreshing, restoring a save or purchasing from the same
offer does not reroll the quote. Close/reopen Inquire for another offer.
World-rule changes close outstanding Inquire offers so stale prices cannot
be charged. Shops continue to charge their catalog base prices.
Plain-text [settings] fields:
  inquireMarkupMin 10
  inquireMarkupMax 40
Both must be positive whole numbers, min <= max. Set them equal for a fixed
markup. Old defaults (25%) migrate to 10–40%; an older custom fixed markup
other than 25% is retained as an equal-minimum/maximum range.

TRAVEL, STARTING LOCATIONS AND SEEKING XP
The intro and first entry into the world say: Monsters generally grow
tougher to the north; beasts grow tougher to the east. Generally matters:
creature tables, coordinate eligibility, minimum HP and negative-coordinate
fallbacks create exceptions. No direction guarantees a harder/easier fight.
The map is 80x64 sectors (5,120), with a 17x17 view. New generated maps use
X -40..39 and Y -32..31; existing older maps retain their coordinate origin.
Starting bounds default to X -30..+10 and Y -30..+10, adjustable. Starts are random,
reachable and passable; no narrower/easier-territory change was made.

Higher Stealth reduces unwanted random encounters, so it may reduce random
XP opportunities, but it does not change level XP thresholds. The original
H)unt command can seek fights: when hunting is allowed, its separate beast
encounter roll has a 1-in-3 chance independent of Stealth. A food load above
99 prevents hunting in the original rules. Hunts use normal world turns;
no guaranteed-fight command or extra XP rule was added. Rest restores lost
HP; gaining a level increases maximum HP.

Other players use their chosen @ color in ANSI, white in ASCII, and update
when the other tab moves in the same shared world. Older characters without
a chosen color receive an available color when the world is updated. The local player stays
centered. Same-square symbols overlap; Nearby/player lists identify names.
PvP does not need to be enabled merely to see other characters.

ONE SHARED WORLD / WORLD-WIDE PVP
The former Easy/Moderate/Original realm split is removed. Everyone now uses
the Original encounter baseline in one shared map, player list and Guild.
Proximity and interior rules still apply. PvP is enabled/disabled for the
whole world in Game setup. There is no character-specific PvP choice.
Paid-inn protection and escape protection still apply when enabled.

Older worlds migrate on load: living Easy/Moderate characters join the
Original world without relocation or loss of HP, possessions, progression,
mail, turns or character identity. Their previous difficulty is retained
as provenance and displayed in Guild/Player record. Earlier historical
entries keep their actual original difficulty. Migrated worlds are marked
Custom. Persisted opened doors, revealed traps and collected items merge
into the shared world, preventing another realm's loot from reappearing.
Old pending difficulty screens become clean name prompts. Backup before
updating if you want to retain the exact earlier world for preservation.

128 CHARACTER MAP COLORS
On the rolled-character approval screen, choose one of 128 named @ colors
before accepting the character. The gold outline is the selected color;
a cyan outline marks the keyboard highlight. C or an arrow enters the
chooser, arrows browse, Enter selects, and Esc returns to the stats prompt.
Page Up/Down or P/N inside the chooser change pages. Then Y accepts the
character or N rerolls outside the chooser. Taken colors are skipped.
Selection uses no turn, survives rerolls and persists with that character.
Your centered @ and the @ seen by other players use this color in ANSI.
ASCII remains entirely white. A new roll previews the first available
color; choose another available color before accepting if preferred. The choice is appearance only and never changes the challenge rating.
Color is retained in new historical character records as well.

CURRENT DECISIONS
Stealth rolls 3..15 before racial bonuses, maximum 18. The optional +1 every
three levels and armor damage reduction default OFF for fresh worlds.
Existing saved world choices are preserved. The +1
Stealth potion is 500–700 shop gold; Inquire stat-potion quotes use a 10–50% markup on the base price
by default. Challenge ratings use accepted post-bonus stats and award no XP
bonus. Further attribute training/skill XP remains discussion only. Starting
bounds now default to -30..+10 on both axes (see the 0.1106 update).

LIVING CHARACTER LIMIT AND RESERVED COLORS
The world permits 100 ACCEPTED LIVING CHARACTERS, not just 100 accounts.
Additional accounts and their past-character records are allowed. Each
account may have one living character. Logged-out survivors still count.
Death or retirement frees the living slot and the map color; history keeps
its recorded color without reserving it. Unaccepted rolls do not count as
living and do not reserve a color, so abandoned drafts cannot fill the world.

A color cannot be selected if an accepted living character already uses it.
The creation screen pages through 128 choices (32 per page), disables taken
choices, identifies their owner in the tooltip, and shows the living count.
Selection itself uses no turn. If two tabs preview the same free color,
only the first acceptance claims it; the other must choose another color.
A full 100-character world blocks acceptance until a death/retirement frees
a slot. The model checks both rules inside the existing shared write lock.

Old worlds with duplicate/missing living colors migrate once: existing
unique choices are kept; later conflicting/missing choices receive unused
colors. Character stats, progression, inventory and historical colors are
unchanged. On new saves, duplicate living colors are rejected. Rerolling
preserves a chosen color if it is still available. The original 32 palette
colors remain supported. Expanded colors are selected deterministically for
readability against the map's dark background; similar shades still exist,
so Nearby names and player lists remain useful. ASCII continues to use white.

The 100 limit is a local game rule, not a measured future server capacity.
Cross-computer server performance has not been benchmarked or promised.

VERSION 0.11 UPDATE
Existing 0.1 browser saves remain in the same storage location and load in
0.11. Refresh ALL game tabs before continuing so older/newer client code
is not mixed. The current saved map, characters and chosen rules are not
reset by this update. New/default worlds leave optional Stealth growth and
armor damage reduction OFF; saved world choices remain as recorded.
World saves now use schema 2; schema 1 backups are accepted and migrated.
Older 0.1 clients cannot read schema 2. Refresh every tab after updating.

The intro travel note now follows the local/server notice. The main screen
no longer repeats the keypad diagram; M)ove help contains it. Mana recovery
keeps the short original-style "You feel mentally better!" and reports it
only when rest restores missing mana. ANSI-style latest-exchange battle
updates apply in both ANSI and the white ASCII color option.

Player record shows the selected account's actual living character, or No
living character. Past adventures have record numbers to distinguish reused
names. Legacy records with no accepted/final stats show one explanation,
not a table full of empty values. Guild shows the current world rules. New
history retains rules at acceptance and subsequent changes; older unrecorded
rules stay Not recorded. Rule changes during play are labeled Custom/mixed.

WORLD MAINTENANCE (GAME SETUP)
Every destructive control explains its scope, offers Backup world, and needs
explicit confirmation. A changed world makes old confirmations
stale: cancel/review the current world and confirm again.
- Reset characters and Guild: ends accepted characters with World reset in
  their histories; clears current adventures, drafts, mail and fights. Keeps
  accounts, existing history, map and world settings.
- Reset player accounts and history: deletes accounts/password records,
  characters, mail and histories; keeps map/settings. All sessions log out.
  Identifiers are not reused. Other open tabs refresh automatically.
- Rebuild world: new random map by default, or a supplied reproducible seed.
  Keeps accounts/history/settings. The warning explains that all current characters end; confirm with Y only
  after reviewing what will be removed and retained. Generation is
  checked before old character/map state is changed.
- Restore default settings: replaces rules/catalogs with defaults, including
  both optional rules ON, keeping map/characters; marks changed records Custom.
  Finish player fights first. Settings imports stay plain text.
- Restore world backup: validates AND migrates the backup before replacing
  this world, preserves its saved settings, and logs out old sessions.
No reset is performed merely by opening these controls or updating the game.

RANDOM WORLDS
A completely fresh world now gets a random saved seed. Reopening preserves
that world. Use New random world, or enter a seed for Build from entered seed.
Manual seed entry still reproduces a map. Every new map must contain valid
reachable starts inside the configured bounds; a failed rebuild leaves the
existing saved world intact.

FUTURE SERVER RULE OWNERSHIP
A server world's owner/administrator controls that world's settings; every
world has its own configuration. Players follow the world's rules, not
personal gameplay exceptions. This local build exposes operator controls to
people with browser access. Enforced admin authorization belongs to the
future server and has not been claimed for browser-only storage.

VERSION 0.1101 UPDATE
Logging in after a character dies clears the old adventure's transient
messages, keeping account/history/world records. Living sessions retain
their current encounter. The color picker uses cyan keyboard highlighting
without the previous selection's tan outline. Main stats show XP and level.
Refresh every game tab after updating. Save format and rules are unchanged.

Release numbering uses 0.1101, 0.1102, etc. for small batches within the 0.11
line, reserving 0.12 for a larger update. Versions are labels, not decimals.

VERSION 0.1102 UPDATE
The top bar identifies the browser reconstruction as © 2026 Foxware. The
recovered title screen keeps its original 1989 notice; License & credits
retains original-game © 1989, 1990 Mark Fox / Foxware and reconstruction
© 2026 Mark Fox / Foxware. No gameplay or save-format changes.

VERSION 0.1103 UPDATE
Logging in clears the previous session's messages for living characters too,
including Saving game / Character saved text. Active encounters, character
stats, inventory, mail and historical records remain intact. Refresh all tabs.

VERSION 0.1104 — DUNGEON TRAP SAFETY
Every floor has a trap-free route connecting its entrance, stairs and final
treasure. Existing mazes get this correction without changing their walls.
S) Search Area reveals active traps within one step (including reachable
diagonals) as !. Walls and blocked diagonal corners prevent detection.
D) Disarm traps safely disables nearby revealed traps in one turn, marking T.
No failure roll. With no revealed trap nearby, D uses no turn. Search always
uses one normal turn. Food and ordinary monster encounter risks still apply.
A revealed ! is still dangerous if stepped on: 1–6 damage once. T is safe.
Discovery and disarming persist for all characters in this shared world.
Outdoor Search retains its recovered behavior. These dungeon mechanics are
Reconstructed additions, not claims about recovered 0.95 dungeon gameplay.
Refresh every game tab; rebuilding the world is unnecessary.

FAILED FLEEING — 0.1104 RECONSTRUCTED RULE
A failed escape from a monster or beast gives it a 35% chance to try a normal
attack. Its ordinary hit check against armor class still determines whether
it hits; Dexterity already affects armor class. This is not a guaranteed hit.
The optional armor damage reduction applies if hit. Successful fleeing avoids
retaliation; the 3/7 escape chance is unchanged. Failed attempts consume no
food or game day, but may now cause injury or death. PvP and dragon escape
behavior is unchanged. Classic 0.95 keeps its recovered no-retaliation rule.

VERSION 0.1105 UPDATE
Failed fleeing now gives monsters/beasts a 35% opportunity to try an attack,
replacing the 50% used in 0.1104. The ordinary hit check still applies.
The top bar shows character and BBS names without the Original rules label.
Guild of the Adventurous retains Classic-style BBS/operator identification,
adds the player username and removes the redundant Original/Rules column.
Players also shows each character's account username. Optional world settings
and historical rule profiles remain available; gameplay rules are unchanged
except for the retaliation probability described above.
On the adventure-ended screen, Q) Save / Exit appears directly below
N) New adventure. Click either command or press its letter. Q saves the
account/world and historical records and logs out; it does not revive the
ended character. Your account remains even after the character dies.
Refresh all tabs. Existing characters, saved worlds and history remain.

VERSION 0.1106 — CONNECTED WORLDS / SOUTHWEST STARTS
New/default characters start at random reachable, passable coordinates from
-30 through +10 on both X and Y. This favors southwest/central territory; it
does not guarantee an easy encounter. Bounds remain operator-configurable.
New maps connect all walkable outdoor regions with short road bridges or
mountain passes, keeping remaining water and mountains impassable. Existing
saved maps get the same connection repair without being regenerated; sites,
characters and previously walkable terrain remain in place. Disconnected
walkable areas may become accessible through new passes.
Old untouched -30..+30 defaults become -30..+10 if reachable terrain exists
there. Custom bounds stay unchanged. Existing characters are not relocated.

Refresh view reloads current saved state without resetting any progress.
At the top of Game setup, New random world makes a new map; Rebuild same map
resets exploration using the current seed. Build from entered seed supports
a repeatable map. Generator updates can change what an older seed produces;
Rebuild same map means this generator's version of that seed. All rebuilds
offer backup and require confirmation, with a clear warning that all current characters end. Accounts and history remain.
These are local operator controls now. On a future server, starting bounds
and rebuild/new-world actions belong to the administrator of each world,
with authorization enforced by the server. Refresh every tab after updating.

VERSION 0.1107 — EDITION NAVIGATION / COMPACT TOP MENU
Choose edition now opens a panel over your game. Back to game and Continue
Reconstructed close the panel, keeping your character, session and encounter.
Classic 0.95 opens in a separate tab; saves remain separate. Escape or Close
also returns to the game. The standalone edition page has a Back control.
Backup world and Restore world are now near the top of Game setup under
World backup / restore, making room in the top menu. Restore still validates
the backup and requires confirmation before replacing the world.
Refresh all tabs. No gameplay, saved character or map changes in this release.

VERSION 0.1108 — CLASSIC-STYLE MENUS AND CLEAR WARNINGS
Menus now use the game's black background and monospaced terminal text:
cyan headings/choices and amber notes/warnings. ASCII keeps all text white.
Game setup uses shorter operator wording. World maintenance asks a familiar
y/n question instead of the old checkbox plus Confirm rebuild workflow.
Rebuilding explicitly warns that ALL current characters will be removed,
including your named character. Living characters become World reset records;
accounts, past records and settings remain. B backs up first, Y confirms,
and N returns to the game. No is focused initially; Enter alone does not
confirm. Stale confirmations still fail without changing the saved world.
No reset/rebuild happens merely by opening a menu or updating the game.

VERSION 0.1110 — EARLIER MENU APPEARANCE
Restores the earlier dark blue-gray panels, light terminal text, bordered
buttons and full input boxes. Clear warnings remain amber. First-use setup,
locked world rules, B/Y/N keyboard choices and backup-required complete reset
are unchanged. No world or character reset is performed by this update.

VERSION 0.1111 — PUBLISHING READINESS
Destructive world controls and warnings are red in ANSI, white in ASCII.
Fixed delayed color-picker focus so Enter can reliably accept your stats
after selecting a color. No gameplay rules or save format changed.

PUBLISHING / MOVING SAVES
This is a static browser game. Upload only the prepared browser files, with
index.html at the site root and the classic/assets subdirectories intact.
The .nojekyll marker is included. No server-side game or shared internet
world is created by publishing these files.
Localhost, file-based play and the published website have separate storage.
To move a world: Game setup -> Backup world at the old address; save that
file, then use Restore world at the new address. Restore replaces that
address's active world after confirmation. Keep the backup for recovery.
Clearing browser data can erase the local active world; exported files remain.
A published static game exposes its browser code/assets to visitors, even
when development is kept in a separate private repository.

December 18 readiness checks: 155 automated model/app-handler tests, 188
static/package checks, and 30 real-browser checks EACH in isolated Chrome
and Edge. Real flows covered setup, creation, color selection, purchases,
local multiplayer/mail/PvP, saves, reload, backup, reset and restore at a
project-style URL. Viewports: 1440x1000, 1280x720, 1024x768 and 390x844.
Direct-file startup also worked in those tested browsers. Firefox and the
actual public GitHub Pages deployment were not tested in this pass.

EDITION HISTORY AND PUBLIC SITE
The edition selector at https://cedarfox.github.io/mythlegend-play/ links
Classic 0.95 and Reconstructed. Classic is based on the recovered earlier
November 1989 version. MythLegend 1.0 was registered with the Copyright
Office in June 1990; its original program has not been found or recovered.
Reconstructed is intended to resemble that later design, not to claim the
original 1.0 program has been recovered. Each edition keeps separate saves.

BBS TRADING
I) Inquire opens the buy/sell menu anywhere in a shop, without requiring a
specific square, or calls the traveling merchant outside a shop. B buys, S
sells and Q returns. Choose numbered items, N/P for additional pages, then
Y/N to confirm or cancel. I returns to the buy/sell menu from any trade view.
Browsing, changing pages, and canceling are free. Completed trades use one
normal turn: 1 food outdoors, 0.1 in cities/dungeons/shops, or included meals
during a paid inn stay. Traveling purchases retain their existing markup.

VERSION 0.1112 — FOOD AND BBS TRADING
At release 0.1112, outdoor food use was 0.5 per turn; cities and dungeons use 0.1. Food rewards
from hunting, food loot and supply searches are doubled. Shops sell 10 food
for 5 gold and buy 10 food for 3 gold. Other sellable items return about 70%
of shop value. I opens keyboard buy/sell menus anywhere inside shops, with
numbered choices and Y/N confirmation. Existing worlds upgrade safely; no
reset is needed. Classic 0.95 remains unchanged.

VERSION 0.1113 — WHOLE FOOD DISPLAY
Food displays as a whole number, rounded down. The stored amount retains
its tenths; this does not change food consumption, rewards, trade prices
or starvation. Existing saves do not need a reset.

VERSION 0.1114 — ONE-SQUARE MOVEMENT
Every ordinary movement keypress moves one square and uses one full turn,
including diagonal steps, at every level. Level 1 no longer jumps three
squares. The Classic browser edition receives the same author-requested
correction. Fractional food remains stored; whole food is still displayed.
Reload the game page to update its program; Refresh view reloads only the
saved world. No character or world reset is needed.

INN KEYBOARD CONTROLS
Inside an inn, R offers a room at the displayed price; Y pays and N cancels.
After payment, 5 rests with meals included. L shows exit help; stand on O
and press E to leave. Use the displayed keyboard keys for these choices.

GAMEPLAY KEYBOARD PRESENTATION (0.1114)
The black gameplay area displays plain key choices, without an on-screen
direction pad or Enter button. Press the displayed key, or type at the
command prompt and use the keyboard Enter key. Header and setup tools
remain outside the active play controls. K is labeled End character and
requires Y/N confirmation; accounts and history remain in Reconstructed.

VERSION 0.1115 — OUTDOOR FOOD BALANCE
Outdoor turns consume 1 food. City and dungeon turns still consume 0.1.
Increased hunting, monster/beast and search food rewards are retained.
Existing saved food is preserved; no reset is needed.

VERSION 0.1116 — STRENGTH POTION
Magical shops sell Strength potion +1 for 500–700 gold. Traveling Inquire
uses a random 10–50% markup on the 500-gold base: 550–750 gold. It is consumed on purchase and permanently adds 1
Strength, up to 19. At 19 the purchase is refused without charging gold
or a turn. It is not a stored healing potion or an item to resell.
Existing worlds receive the catalog row once; custom rows are retained.
Shop row: strength-potion strength 1 500 magical Strength potion +1

Strength and Stealth potions each receive an independent price roll. Shop
prices are 500 + a random whole number from 0 through 200. Prices remain
fixed through browsing, confirmation and reload for the same shop visit;
leaving and returning rolls new prices. Inquire rolls each potion markup
from 10 through 50 percent. Other Inquire items keep the world markup rules.

OUTDOOR ROADS (0.1116)
Outdoor # roads halve your normal random monster encounter chance after
Stealth is considered. Hunting, city/dungeon rates and PvP are unchanged.
For example, a 62.5% wilderness chance becomes 31.25% on a road.

VERSION 0.1117 — STRENGTH-BASED FOOD CAPACITY
Food capacity is 100 + (Strength × 10): Strength 18 allows 280 food.
Hunting, searches, food loot, purchases and PvP loot use this capacity.
Rewards fill remaining room; excess is left behind. A food pack must fit
in full before you are charged. Character info (C) shows the capacity.
Existing food above the cap is retained, but no more can be acquired until
there is room. A Strength increase raises capacity immediately.

VERSION 0.1118 — STAT POTION DROPS
Monsters with item treasure can now drop Strength +1 or Stealth +1 potions.
The item roll still chooses potion, sword or armor with equal chances.
Within a potion result: 10% Strength, 10% Stealth, 80% healing. Strength
and Stealth drops are consumed immediately for a permanent point, capped
at Strength 19 and Stealth 18. A capped stat result gives a healing potion
to carry instead. Healing potions remain stored for later use.
Strength drops immediately increase food capacity. Existing saves work
without a reset. Beast food rewards and gold reward rules are unchanged.
