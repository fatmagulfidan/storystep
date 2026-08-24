'use strict';

// A1: simple past appears, sentences grow to eight or ten words, 120-200 words
// per text. Two of these are Aesop, retold at level - the fables are public
// domain, the wording here is ours.
module.exports = [
  {
    slug: 'the-lion-and-the-mouse',
    title: 'The Lion and the Mouse',
    cefrLevel: 'A1',
    kind: 'story',
    themes: ['animals', 'fables'],
    coverEmoji: '🦁',
    source: 'Aesop (public domain), retold for A1',
    license: 'Public domain fable, StoryStep adaptation',
    body: `A big lion slept under a tree. A little mouse ran over his nose.

The lion opened his eyes and caught the mouse with one paw.

"Please let me go," said the mouse. "One day I will help you."

The lion laughed. "You are very small. How can you help me?" But he opened his paw, and the mouse ran away.

Some weeks later, hunters came to the forest. They caught the lion in a strong net. The lion pulled and pulled, but the net did not break. He roared for help.

The little mouse heard him. She ran to the net and began to bite the ropes. She bit one rope, then another, then another.

Soon there was a big hole in the net, and the lion was free.

"You were right," said the lion. "Small friends can be great friends."`,
    glossary: [
      { word: 'slept', definitionEn: 'was sleeping (past of sleep)', translationTr: 'uyudu', example: 'A big lion slept under a tree.' },
      { word: 'caught', definitionEn: 'took and held (past of catch)', translationTr: 'yakaladı', example: 'The lion caught the mouse.' },
      { word: 'paw', definitionEn: 'the foot of an animal like a cat or lion', translationTr: 'pençe', example: 'He caught the mouse with one paw.' },
      { word: 'hunters', definitionEn: 'people who catch wild animals', translationTr: 'avcılar', example: 'Hunters came to the forest.' },
      { word: 'net', definitionEn: 'ropes tied together to catch animals or fish', translationTr: 'ağ', example: 'They caught the lion in a net.' },
      { word: 'roared', definitionEn: 'made a very loud sound like a lion', translationTr: 'kükredi', example: 'He roared for help.' },
      { word: 'bite', definitionEn: 'to cut something with your teeth', translationTr: 'ısırmak', example: 'She began to bite the ropes.' },
      { word: 'free', definitionEn: 'not held, able to go', translationTr: 'özgür', example: 'The lion was free.' },
    ],
    questions: [
      { prompt: 'Why did the lion let the mouse go?', options: ['He was not hungry', 'The mouse promised to help him one day', 'The mouse ran too fast', 'The hunters came'], correctIndex: 1 },
      { prompt: 'What caught the lion later?', options: ['A strong net', 'A deep hole', 'Another lion', 'A big cage'], correctIndex: 0 },
      { prompt: 'How did the mouse help?', options: ['She called other lions', 'She pulled the net away', 'She bit the ropes', 'She found the hunters'], correctIndex: 2 },
      { prompt: 'What does the story teach us?', options: ['Lions are dangerous', 'Never sleep under a tree', 'Small friends can help a lot', 'Mice are afraid of nets'], correctIndex: 2 },
    ],
  },
  {
    slug: 'the-boy-who-cried-wolf',
    title: 'The Boy Who Cried Wolf',
    cefrLevel: 'A1',
    kind: 'story',
    themes: ['animals', 'fables'],
    coverEmoji: '🐑',
    source: 'Aesop (public domain), retold for A1',
    license: 'Public domain fable, StoryStep adaptation',
    body: `A boy worked on a hill near a village. Every day he watched twenty white sheep.

The work was quiet, and the boy was bored.

One morning he had an idea. He ran down the hill and shouted, "Wolf! Wolf! A wolf is eating the sheep!"

All the people ran up the hill with sticks. But there was no wolf. The boy laughed and laughed.

Two days later, he did it again. "Wolf! Wolf!" The people ran up the hill again. Again there was no wolf. Now they were angry.

Then, one evening, a real wolf came out of the forest.

"Wolf! Wolf!" shouted the boy. "Please help me!"

The people heard him, but nobody came. "He is laughing at us again," they said.

The wolf took two sheep into the forest, and the boy sat down and cried.

Nobody believes a boy who tells lies, even when he tells the truth.`,
    glossary: [
      { word: 'village', definitionEn: 'a very small town', translationTr: 'köy', example: 'He worked near a village.' },
      { word: 'sheep', definitionEn: 'a farm animal with soft white wool', translationTr: 'koyun', example: 'He watched twenty sheep.' },
      { word: 'bored', definitionEn: 'not interested, with nothing to do', translationTr: 'sıkılmış', example: 'The boy was bored.' },
      { word: 'shouted', definitionEn: 'said something very loudly', translationTr: 'bağırdı', example: 'He shouted, "Wolf!"' },
      { word: 'wolf', definitionEn: 'a wild animal like a big grey dog', translationTr: 'kurt', example: 'A real wolf came.' },
      { word: 'angry', definitionEn: 'feeling very cross about something', translationTr: 'kızgın', example: 'Now they were angry.' },
      { word: 'lies', definitionEn: 'things you say that are not true', translationTr: 'yalanlar', example: 'He tells lies.' },
      { word: 'truth', definitionEn: 'what really happened', translationTr: 'gerçek, doğru', example: 'He tells the truth.' },
    ],
    questions: [
      { prompt: 'What was the boy’s job?', options: ['Cooking for the village', 'Watching the sheep', 'Hunting wolves', 'Working in the forest'], correctIndex: 1 },
      { prompt: 'Why did the boy shout the first time?', options: ['He saw a wolf', 'He was afraid', 'He was bored and wanted fun', 'He lost a sheep'], correctIndex: 2 },
      { prompt: 'What happened when the real wolf came?', options: ['Nobody came to help', 'The people came quickly', 'The wolf ran away', 'The boy caught the wolf'], correctIndex: 0 },
      { prompt: 'What is the lesson of the story?', options: ['Wolves are fast', 'Sheep need a hill', 'Do not work alone', 'People stop believing a liar'], correctIndex: 3 },
    ],
  },
  {
    slug: 'sara-plays-football',
    title: 'Sara Plays Football',
    cefrLevel: 'A1',
    kind: 'story',
    themes: ['sports', 'school'],
    coverEmoji: '⚽',
    body: `Sara loved football, but she never played with the school team.

"Football is for boys," said Kerem in her class.

Sara did not answer. She went home and practised in the garden. She practised on Monday, Tuesday and Wednesday. Her dog watched her every day.

On Thursday, the team needed one more player. The teacher looked at the class.

"I can play," said Sara.

Some children laughed, but the teacher gave her a shirt.

In the first minutes, Sara made a mistake and lost the ball. Her face was hot.

Then the ball came to her again. She ran fast, she looked up, and she kicked. The ball went into the goal.

Her team shouted her name. Even Kerem shouted it.

"Where did you learn that?" he asked.

"In my garden," said Sara. "Every day."`,
    glossary: [
      { word: 'team', definitionEn: 'a group of people who play together', translationTr: 'takım', example: 'She played with the school team.' },
      { word: 'practised', definitionEn: 'did something many times to get better', translationTr: 'çalıştı, antrenman yaptı', example: 'She practised in the garden.' },
      { word: 'player', definitionEn: 'a person who plays a game', translationTr: 'oyuncu', example: 'The team needed one more player.' },
      { word: 'mistake', definitionEn: 'something you do wrong', translationTr: 'hata', example: 'Sara made a mistake.' },
      { word: 'kicked', definitionEn: 'hit something with your foot', translationTr: 'vurdu (ayakla)', example: 'She kicked the ball.' },
      { word: 'goal', definitionEn: 'the place where you must put the ball to win a point', translationTr: 'kale, gol', example: 'The ball went into the goal.' },
    ],
    questions: [
      { prompt: 'Where did Sara practise?', options: ['At school', 'In her garden', 'In the park', 'On the street'], correctIndex: 1 },
      { prompt: 'Why did the teacher give Sara a shirt?', options: ['The team needed a player', 'Sara was the best in class', 'Kerem was ill', 'It was her birthday'], correctIndex: 0 },
      { prompt: 'What happened at the start of the game?', options: ['She scored a goal', 'She fell down', 'She lost the ball', 'She left the field'], correctIndex: 2 },
      { prompt: 'How did Kerem feel at the end?', options: ['Still angry', 'Bored', 'Sad', 'Surprised and happy'], correctIndex: 3 },
    ],
  },
  {
    slug: 'a-day-at-space-camp',
    title: 'A Day at Space Camp',
    cefrLevel: 'A1',
    kind: 'nonfiction',
    themes: ['space', 'science'],
    coverEmoji: '🚀',
    body: `At space camp, children learn how astronauts live and work.

The day starts early. First, the children put on blue suits. Then they go to the training room.

In the training room there is a big chair. The chair turns around and around. Astronauts use it to learn about moving in space. Some children feel dizzy!

After lunch, the children build a small rocket with paper and glue. They put it on the field outside. Everybody counts: "Three, two, one!" The rocket goes up into the sky.

In the evening, the teacher opens the roof of the science room. The children look through a telescope. They see the moon, and they see the rings of Saturn.

"Space is very far away," says the teacher, "but you can see it from here."`,
    glossary: [
      { word: 'astronauts', definitionEn: 'people who travel into space', translationTr: 'astronotlar', example: 'Astronauts live and work in space.' },
      { word: 'suits', definitionEn: 'special clothes for a job', translationTr: 'giysiler, kıyafetler', example: 'They put on blue suits.' },
      { word: 'training', definitionEn: 'learning to do something well', translationTr: 'eğitim, antrenman', example: 'They go to the training room.' },
      { word: 'dizzy', definitionEn: 'feeling that everything is turning', translationTr: 'başı dönen', example: 'Some children feel dizzy.' },
      { word: 'rocket', definitionEn: 'a machine that flies into space', translationTr: 'roket', example: 'They build a small rocket.' },
      { word: 'telescope', definitionEn: 'a tube that makes far things look near', translationTr: 'teleskop', example: 'They look through a telescope.' },
    ],
    questions: [
      { prompt: 'What do the children do first?', options: ['Build a rocket', 'Put on blue suits', 'Use the telescope', 'Eat lunch'], correctIndex: 1 },
      { prompt: 'Why do astronauts use the turning chair?', options: ['To learn about moving in space', 'To rest after lunch', 'To play a game', 'To look at the moon'], correctIndex: 0 },
      { prompt: 'What do the children see in the telescope?', options: ['A rocket and a plane', 'The sun and the sea', 'The moon and Saturn’s rings', 'Stars and birds'], correctIndex: 2 },
    ],
  },
];
