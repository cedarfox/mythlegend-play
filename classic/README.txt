MYTHLEGEND 0.95 — SINGLE-PLAYER BROWSER PLAYTEST
Based on the original MythLegend game by Mark Fox / Foxware.
Copyright (c) 1989, 1990 Mark Fox / Foxware.
Author-authorized browser adaptation, copyright (c) 2026 Mark Fox / Foxware.
The recovered v0.95 source retains its original 1989 notice.

1. Extract the whole ZIP to a folder.
2. Open index.html in a current desktop browser.
3. Press N, enter your name, choose a race and class, and accept your stats.

No installation, SkyTerm, Skyline, Amiga software, server or account is
required. The game works offline and contains no external dependencies.
The original source and story are being adapted, not emulated. This is
the first playable build; the author should review it for remaining
differences. Its terminal styling is a reconstruction using system fonts.

Use Instructions for the original manual and Browser guide for controls,
save details, and compatibility notes. Commands work immediately; names
and healing amounts need Enter. You can also click the command buttons.

Movement: 7 NW, 8 N, 9 NE, 4 W, 6 E, 1 SW, 2 S, 3 SE.
Each keypress moves one square and uses one turn, at every level. Diagonal
steps change both coordinates by one and still use one turn. This is an
author-requested browser movement correction; recovered source is retained.
5 Rest; H Hunt; S Search; I Inquire; C Character; U Use potion; 0 Cast.
F Fight; M Go to 0,0; E Enter lair at 0,0; ? Menu; X Settings; Q Quit.

The original level-0 quit restriction and 75-move sessions are retained.
Q at level 0 discards the character after confirmation. Q at level 1 or
higher saves it; R then begins a new session. Death ends the adventure.

In addition, each action checkpoints locally in the browser, including
level 0 and combat, so closing/reopening can suspend an unfinished
session without resetting its move allowance. This is separate from Q.
Browser storage can be cleared or unavailable. Use Backup save to keep
a JSON file; Restore save loads it. Saves stay on your computer and are
not synchronized between browsers or file locations.

To remove: delete the extracted folder. Downloaded backup saves and
browser storage are separate; clear them if you also want to remove saves.

ORIGINAL LOCATION-BASED CREATURE STRENGTH
Monsters add Y / 3 to base HP; a negative result resets to 10 HP.
Beasts add X / 3 to base HP, with a minimum of 20 HP. Both add X + Y
to base XP, with minimum rewards of 20 XP for monsters and 100 for beasts.
Creature-file minimum X/Y values separately restrict which can appear.
North/east generally increase strength/rewards; south/west reduce them,
subject to those minimums and the monster reset. This does not measure
distance from the starting point or directly scale with character level.
For example, Snake starts at 1 base HP / 600 XP. At (30,30) it has 20
encounter HP / 660 XP; at (-30,-30), 20 HP / 540 XP.
The different axes may be intentional; the source does not explain why.
These rules are preserved, not classified as a confirmed bug. The same
explanation is available from the Browser guide button above the game.

LICENSE: Free personal play and free sharing of complete, unchanged
copies only. No commercial use or modifications without written permission.
Include all notices when sharing. Read LICENSE.txt for the complete terms.

Credits: Mark Fox / Foxware: original game design, story, code, data and
ASCII art. Browser adaptation developed with Codex at Mark Fox's request.
No third-party JavaScript libraries, fonts, emulators or ROMs are bundled.
Death Wheel, by Harry James Fox, is a separate Foxware game.

Source archive:
https://discmaster.textfiles.com/file/21003/BS1%20part%2058.zip/BS1%20part%2058/C-net%20Amiga%201.2.adf/ARexxFiles/myth.lzh
SHA-256: B94DD35066E05FCAA92A4A57F1ACBCADFC9A5BF6F0C11EDB16569988516610C2
The preserved original archive has not been edited or executed.

CONFIGURATION UPDATE — DECEMBER 15, 2026
Game setup restores the original operator-configurable rules: moves per
session, creature counts, dragon HP/gold, Guild threshold and host/operator
names. Monster/beast rows are editable, as in the original files. Defaults
remain unchanged. Read CONFIGURATION.txt for details and settings.js use.
Setup and Guild history are saved with browser checkpoints and backups.
An active session's remaining moves and current opponent are preserved.

The same ZIP is designed for Linux/macOS browsers as well as Windows.
Windows Chrome is tested; Linux/macOS have not been directly verified.
A crossed-swords Windows icon is in assets/mythlegend.ico, with SVG/PNG
versions. It is based on the original ASCII title and period window colors.
