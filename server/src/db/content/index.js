'use strict';

const texts = [
  ...require('./preA1'),
  ...require('./a1'),
  ...require('./a2'),
  ...require('./b1'),
];

// Reading speed we expect at each level, used to show "about 4 minutes" on a
// library card.
const WPM_BY_LEVEL = { preA1: 25, A1: 45, A2: 70, B1: 100 };

function wordCount(body) {
  return body.split(/\s+/).filter(Boolean).length;
}

function estMinutes(body, level) {
  return Math.max(1, Math.round(wordCount(body) / WPM_BY_LEVEL[level]));
}

module.exports = { texts, wordCount, estMinutes, WPM_BY_LEVEL };
