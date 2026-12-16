/* MythLegend 0.95 — original operator-configurable settings.
 * Defaults match the recovered source. The Game setup panel can change them
 * without editing code and stores them with your local browser checkpoint.
 * To apply edits to this file to an existing checkpoint, open Game setup
 * and choose "Load settings.js", then Save setup.
 * These supported settings are permitted by the game's license.
 */
(function(g){g.MythSettings={
  bbsname: 'The Foxes Den',
  sysopname: 'Mark Fox',
  moves: 75,             // Maximum moves per session; applies to the NEXT session.
  levhigh: 5,            // Character level must be GREATER than this to enter the Guild.
  monnumb: 20,           // Select from the FIRST this many monster entries.
  beanumb: 10,           // Select from the FIRST this many beast entries.
  dragHP: 1700,
  dragGold: 100000000,
  // null uses the recovered original tables. Game setup also provides editors.
  // Custom rows use: name hp ac hit damage xp treasure bonus level die minX minY
  monsters: null,
  beasts: null
};if(typeof module!=='undefined')module.exports=g.MythSettings;})(globalThis);
