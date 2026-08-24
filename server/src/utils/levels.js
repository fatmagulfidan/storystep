'use strict';

const LEVELS = ['preA1', 'A1', 'A2', 'B1'];

function levelIndex(level) {
  return LEVELS.indexOf(level);
}

// A child sees their own level plus one step down and one step up: familiar
// enough not to discourage, hard enough to move them forward.
function nearbyLevels(level) {
  const i = levelIndex(level);
  if (i === -1) return LEVELS;
  return LEVELS.slice(Math.max(0, i - 1), i + 2);
}

function nextLevel(level) {
  const i = levelIndex(level);
  return i === -1 || i === LEVELS.length - 1 ? level : LEVELS[i + 1];
}

module.exports = { LEVELS, levelIndex, nearbyLevels, nextLevel };
