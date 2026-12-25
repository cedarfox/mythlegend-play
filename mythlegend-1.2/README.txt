MYTHLEGEND 1.2 — PRERELEASE BUILD 1.2001
Mark Fox / Foxware

A NEW GAME LINE
MythLegend 1.2 is separate from Classic 0.95 and Reconstructed 0.1118.
It develops the author's game further rather than claiming to be the
unrecovered 1.0 program. Each edition has separate browser saves.
Reconstructed world backups CANNOT be imported into 1.2.

FIRST-USE WORLD SETUP
Choose World map size from one dropdown:
  Current size — 80 × 64
  128 × 128
  256 × 256
You may choose 1–32 cities and 1–32 dungeon entrances. Size defaults are:
  80 × 64: 3 cities, 3 dungeons
  128 × 128: 6 cities, 6 dungeons
  256 × 256: 12 cities, 12 dungeons
Every world also has one Dragon Fortress on reachable land at a random
location in its northeast quadrant. Water and mountains remain barriers,
with connected roads/passes so no walkable land region is isolated.
The map view remains 17 × 17; choosing a larger world does not shrink text.

New characters start in the southwest. Coordinates are signed: west/south
are negative; east/north are positive. Both minimum X AND minimum Y must
be met for an outdoor creature to appear. Creature thresholds progress
across negative and positive coordinates from southwest to northeast.
The file monster-placements.txt lists all default thresholds by map size.
Dungeon creature selection instead uses floor depth.

Stealth progression and armor damage reduction default ON in new worlds.
You can turn them off before creating the world. Creation locks the rules.
A seed reproduces a new layout when size and destination counts also match.
Rebuild same map retains its existing terrain and destination coordinates.

CHANGING WORLDS AND BACKUPS
The Game setup menu has Backup world, Restore world, and rebuild controls.
New map size and destination counts apply only when making a new map.
Rebuild warnings appear before current adventures end. Accounts/history
are retained by rebuild; complete reset has its own stronger warning and
requires downloading a backup first. Downloaded backup files are never
removed by an in-browser reset. A restored 1.2 world retains its own map,
accounts and rules. Classic and Reconstructed data are never imported or
modified by 1.2 resets. Back up before clearing browser/site data.
This release runs in your browser; a shared online server is a future step.
It currently permits 100 living characters in a world.

BBS KEYBOARD CONTROLS
Use the displayed keys. The active play area has no mouse action buttons.
Keyboard commands act immediately; the command field also accepts a key
followed by keyboard Enter. Top menus and setup dialogs remain normal
browser controls. Ignore browser password-manager icons inside inputs.

Movement:
  7 northwest   8 north   9 northeast
  4 west                  6 east
  1 southwest   2 south   3 southeast
Every movement is one square and one full turn, at every level. A diagonal
changes each coordinate by one. Blocked movement uses no turn. Both side
squares must be passable for a diagonal step; no cutting through corners.

Main commands:
  H Hunt (outdoors)       S Search area / supplies
  I Inquire / trade      C Character information and food capacity
  U Use an object        5 Rest
  0 Cast                 E Enter city/cave/building, stairs or nearby door
  P Players              A Attack a nearby player (if world PvP is enabled)
  W Write message        Y Read/reply to nearby messages
  N Notice               X Player settings
  ? Help                 Q Save / exit
  K End character — permanent, with Y/N confirmation
Inside an inn: R offers a paid room; Y pays, N cancels; 5 rests after paying.
L shows exit help. Stand on O and press E to leave a building.
Inside a dungeon: S reveals nearby traps, D disarms revealed nearby traps.
A key can open a locked door. A rope can bridge an optional chasm.

THE LOCAL MAP
  @ You   C City   D Dungeon entrance   F Dragon Fortress
  # Outdoor road/pass/bridge   . Impassable water   ^ Mountains
  & Forest   ~ Marsh   = Desert   blank Plains
Indoor symbols differ: # wall, O exit, C closed door, L locked door,
^ building, B keeper, | counter, i item, $ gold, < up, > down,
! revealed active trap, T safe trap.
Outdoor roads halve the normal random monster encounter probability.
This is after Stealth, and does not change hunting, interiors or PvP.

INQUIRE AND DRAGON CLUES
I opens the BBS buy/sell menu anywhere outside combat. It also shows a
Dragon rumor based on the actual fortress location and your outside-world
position. Far away: general compass direction. Closer: approximate distance.
Closer still: precise north/south and east/west offsets. Nearby: the fortress
coordinate and F marker. Hints cost no gold or turn. I returns to this menu
from trading lists. The directions are clues, not a guarantee that a
straight line crosses passable terrain. Follow roads and passes around
barriers. Stand on F and use E only when ready to confront the dragon.

FOOD
Outdoor turns consume 1 food; city/dungeon/shop turns consume 0.1.
Paid inn stays include meals. Free menus and individual combat rounds do
not consume food; a completed/escaped ordinary battle uses its normal turn.
Food is stored to tenths but displayed as whole units rounded down.
At zero food, normal turn accounting causes 2 HP hunger damage.
Food capacity = 100 + (Strength × 10). Strength 18 permits 280 food.
C displays capacity. Hunting, searches, food loot, buying and PvP loot
respect it. Food rewards fill remaining room; excess is left behind.
A purchased pack must fit fully before gold is charged. Existing food above
capacity is retained, but no more can be acquired until there is room.
Hunting, beast/monster food loot and supply-search food rewards are doubled.
A successful hunt at capacity is blocked without spending a turn.

TRADING
I opens buy/sell; B buys, S sells, Q returns. Numbered items select a row.
N/P changes pages. Y/N confirms/cancels. Browsing is free; a completed trade
uses one normal turn. A shop can be used from anywhere inside its room.
Food buys as 10 food for 5 gold everywhere, including traveling Inquire.
Food sells as 10 for 3 gold. Other stored items generally sell for 70% of
base shop value, rounded down. Selling sword/armor removes the entire
current equipped bonus. Consumed stat/skill potions are not inventory to sell.
Stock is unlimited in this release; selling does not create finite stock.

STAT POTIONS
Strength +1 and Stealth +1 potions cost 500–700 shop gold: 500 plus a random
whole number from 0 through 200, separately rolled for each type per visit.
Prices stay fixed while browsing, confirming, canceling and reloading during
that shop visit. Leaving and returning can roll new prices.
Traveling Inquire uses a 10–50% markup on the 500-gold base: 550–750 gold.
Other traveling items use the world's ordinary Inquire markup range.
Stat potions take effect immediately when purchased, permanently adding
one point; Strength caps at 19 and Stealth at 18. At the cap, buying is
refused without charging gold or a turn. Strength raises food capacity too.

Monsters with item treasure retain equal potion/sword/armor chances.
Within a potion result: 10% Strength +1, 10% Stealth +1, 80% stored healing.
Stat drops take effect immediately. A capped-stat result becomes a stored
healing potion instead. Beasts normally provide food, not gold or items.

ARMOR AND STEALTH RULES
Both rules default ON for new 1.2 worlds and are locked with world setup.
Stealth progression: +1 every three levels, up to 18, with no retroactive
bonuses. Armor damage reduction subtracts the equipped armor bonus from a
physical hit, with at least 1 damage on a successful hit. It also improves
Armor Class. Magical damage is not reduced by this physical-armor rule.
Armor +1 costs 150 gold, +2 costs 600, +3 costs 2,400, +4 costs 9,600.
These are base blacksmith prices; Inquire adds its ordinary markup.

MONSTERS AND GOLD
Normal monster starting HP = base HP + Y/3. The inherited negative-HP
fallback remains 10. Beast HP = max(20, base HP + X/3).
XP = base XP + X + Y, with minimum 20 for monsters or 100 for beasts.
These use outdoor coordinates, even in interiors. Damage, accuracy and
Armor Class do not directly scale with coordinates; species differ.

For a GOLD-carrying normal monster:
  1. Base payout = configured gold bonus + a random 1–6.
  2. Roll another six-sided die:
       1: No gold at all, including no HP gold bonus.
       2: Base payout × 0.9
       3: Base payout unchanged
       4: Base payout × 1.1
       5: Base payout × 1.2
       6: Base payout × 1.3
  3. For results 2–6, round the adjusted base to the nearest whole gold,
     then add half its coordinate-adjusted STARTING HP, rounded up.
Starting HP is recorded before damage. Wounding the monster does not reduce
this bonus. Gold rewards are not doubled. Food/item/no-treasure species
keep their distinct treasure types. Dragon retirement rewards and PvP
transfer use their separate rules. Gold has no carrying limit.

COMBAT
1 Attack, 2 Flee, 3 Cast, 4 Zap wand (if owned), 5 Healing potion (if owned).
Wands are single-use. Normal monsters are destroyed; beasts destroyed by
wands yield no food loot. A wand deals 100 damage to a dragon or PvP target.
Wand use is a separate combat round: no extra sword strike and no immediate
monster retaliation, including a dragon that survives. No wand means no
melee attack is substituted. In PvP the other player still gets their turn.
Fleeing an ordinary monster/beast succeeds 3 times in 7. A failed flee has
a 35% opportunity for the enemy to attack; its hit roll still applies.
Melee damage = random 0..(level + 6) + ceil(Strength/2) + sword bonus.
Fighters gain Strength +1 each five levels, capped at 19. Other classes
retain their class-specific advancement. Stats are separate from equipment.

SAVING, SHARED TABS AND RECORDS
Actions checkpoint automatically on this device. Save / Logout releases
your character lock. An already controlled character cannot be played in
two tabs. A second account can play in another tab in the same browser;
that is local shared storage, not internet multiplayer. Different devices
currently have separate worlds unless a backup is explicitly transferred.
After an app update, reload the page; Refresh view reloads saved world
state, not the program. No reset is needed for ordinary app updates.
Messages follow character identity; replacing a world logs old tabs out.
World backup/restoration keeps accounts, Guild, history and locked rules.
Downloaded backups must be kept by you; clearing site data cannot restore
files that were not downloaded.

CREDITS AND PERMISSION
Original MythLegend © 1989, 1990 Mark Fox / Foxware.
MythLegend 1.2 browser line © 2026 Mark Fox / Foxware.
This line is based on Reconstructed 0.1118 and the recovered Classic 0.95
material. It does not change or replace those separate published editions.
See LICENSE.txt for the unchanged permission and copyright terms.

EQUIPMENT — BUILD 1.2001
Monster and PvP loot replaces your sword or armor only when stronger.
Bonuses never add together. Equal or weaker equipment leaves yours unchanged.
Existing saved equipment is retained when updating.
