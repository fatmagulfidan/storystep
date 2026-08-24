'use strict';

// A2: past and future together, longer sentences with because/but/when,
// 200-280 words per text.
module.exports = [
  {
    slug: 'the-tortoise-and-the-hare',
    title: 'The Tortoise and the Hare',
    cefrLevel: 'A2',
    kind: 'story',
    themes: ['animals', 'fables'],
    coverEmoji: '🐢',
    source: 'Aesop (public domain), retold for A2',
    license: 'Public domain fable, StoryStep adaptation',
    body: `The hare was the fastest animal in the forest, and he never stopped talking about it.

"Nobody here can run like me," he said one morning. "You all walk like old trees."

The other animals were tired of listening, but nobody argued with him. Nobody except the tortoise.

"I will race you," said the tortoise quietly.

The hare laughed so hard that he had to sit down. "You? You carry your house on your back!"

The next day, all the animals came to watch. The fox drew a line in the sand, counted to three, and the race began.

The hare disappeared in a cloud of dust. The tortoise started walking.

After ten minutes the hare looked back. He could not even see the tortoise. "I have hours," he thought. "I will rest under this tree and finish later."

He closed his eyes, and he fell asleep.

The tortoise did not stop. He did not run and he did not rest. He simply put one foot in front of the other, again and again, all afternoon.

When the hare woke up, the sun was low. He jumped to his feet and ran faster than ever, but it was too late. At the end of the road, the animals were cheering, and the tortoise was already standing on the finish line.

"How?" the hare asked.

"You are faster," said the tortoise. "But I never stopped."`,
    glossary: [
      { word: 'hare', definitionEn: 'a wild animal like a big fast rabbit', translationTr: 'yaban tavşanı', example: 'The hare was the fastest animal.' },
      { word: 'tortoise', definitionEn: 'a slow animal with a hard shell on its back', translationTr: 'kaplumbağa', example: 'The tortoise started walking.' },
      { word: 'argued', definitionEn: 'said the opposite, disagreed', translationTr: 'itiraz etti, tartıştı', example: 'Nobody argued with him.' },
      { word: 'race', definitionEn: 'a competition to see who is fastest', translationTr: 'yarış', example: 'I will race you.' },
      { word: 'disappeared', definitionEn: 'went away so you could not see it', translationTr: 'gözden kayboldu', example: 'The hare disappeared in dust.' },
      { word: 'rest', definitionEn: 'to stop working and relax', translationTr: 'dinlenmek', example: 'I will rest under this tree.' },
      { word: 'cheering', definitionEn: 'shouting happily to support someone', translationTr: 'tezahürat yapmak', example: 'The animals were cheering.' },
      { word: 'finish line', definitionEn: 'the end of a race', translationTr: 'bitiş çizgisi', example: 'He stood on the finish line.' },
    ],
    questions: [
      { prompt: 'Why did the other animals not argue with the hare?', options: ['They agreed with him', 'They were tired of listening', 'They were afraid of him', 'They could not hear him'], correctIndex: 1 },
      { prompt: 'What did the hare do during the race?', options: ['He fell asleep under a tree', 'He took the wrong road', 'He hurt his leg', 'He helped the tortoise'], correctIndex: 0 },
      { prompt: 'How did the tortoise win?', options: ['He ran very fast at the end', 'A fox carried him', 'He kept going without stopping', 'The hare gave up'], correctIndex: 2 },
      { prompt: 'What does the tortoise mean by "I never stopped"?', options: ['He is faster than the hare', 'He knew a shorter road', 'He slept well the night before', 'Steady effort beats pure speed'], correctIndex: 3 },
    ],
  },
  {
    slug: 'why-do-birds-fly-south',
    title: 'Why Do Birds Fly South?',
    cefrLevel: 'A2',
    kind: 'nonfiction',
    themes: ['nature', 'science'],
    coverEmoji: '🕊️',
    body: `Every autumn, something strange happens above our heads. Millions of birds leave the places where they were born and fly thousands of kilometres to the south. A few months later, they come back. Scientists call this migration.

Birds do not travel because they are cold. Feathers keep them warm even in winter. They travel because of food. In winter, insects disappear and many plants stop growing, so there is not enough to eat. In the south, the weather is warm and food is easy to find.

How do birds know the way? This question is still not completely answered, but scientists know some of it. Some birds follow rivers, mountains and coasts, like a map. Others use the position of the sun during the day and the stars at night. Many birds can also feel the magnetic field of the Earth, almost like a compass inside their body.

The journey is dangerous. Storms, tall buildings and tired wings kill many birds every year. Small birds sometimes fly for more than sixty hours without stopping.

One bird makes the longest journey of all. The Arctic tern flies from the Arctic to the Antarctic and back again — about seventy thousand kilometres every year. In its life, an Arctic tern flies far enough to reach the moon and come back.

So when you see a line of birds in an autumn sky, remember: they are not simply flying away. They are following a map that is older than every city on Earth.`,
    glossary: [
      { word: 'migration', definitionEn: 'the long journey animals make each year', translationTr: 'göç', example: 'Scientists call this migration.' },
      { word: 'feathers', definitionEn: 'the light soft things that cover a bird', translationTr: 'tüyler', example: 'Feathers keep them warm.' },
      { word: 'insects', definitionEn: 'small animals like flies and ants', translationTr: 'böcekler', example: 'In winter, insects disappear.' },
      { word: 'coasts', definitionEn: 'the places where land meets the sea', translationTr: 'kıyılar', example: 'Some birds follow coasts.' },
      { word: 'magnetic field', definitionEn: 'an invisible force around the Earth', translationTr: 'manyetik alan', example: 'Birds feel the magnetic field.' },
      { word: 'compass', definitionEn: 'a tool that shows you which way is north', translationTr: 'pusula', example: 'Like a compass inside their body.' },
      { word: 'journey', definitionEn: 'a long trip from one place to another', translationTr: 'yolculuk', example: 'The journey is dangerous.' },
    ],
    questions: [
      { prompt: 'Why do birds fly south in winter?', options: ['They are too cold', 'There is not enough food', 'They follow other animals', 'Their feathers fall out'], correctIndex: 1 },
      { prompt: 'Which of these do birds NOT use to find the way?', options: ['The stars', 'The Earth’s magnetic field', 'Rivers and mountains', 'Maps drawn by people'], correctIndex: 3 },
      { prompt: 'What makes the Arctic tern special?', options: ['It never lands on the ground', 'It is the biggest bird', 'It makes the longest journey', 'It flies only at night'], correctIndex: 2 },
      { prompt: 'What does the last paragraph suggest?', options: ['Migration is very old', 'Birds like cities', 'Autumn is the best season', 'Birds are lost'], correctIndex: 0 },
    ],
  },
  {
    slug: 'the-lost-kite',
    title: 'The Lost Kite',
    cefrLevel: 'A2',
    kind: 'story',
    themes: ['family', 'friendship'],
    coverEmoji: '🪁',
    body: `Emir got the kite from his grandfather, two weeks before the old man went to hospital. It was blue, with a long yellow tail, and Emir flew it every Saturday on the hill behind the school.

One windy afternoon, the string broke. The kite climbed higher, turned twice in the air, and disappeared behind the roofs of the town.

Emir looked for it until it was dark. He walked home slowly, and he did not eat his dinner.

The next morning, he made a poster: LOST BLUE KITE. He drew a picture of it and wrote his phone number at the bottom. His sister helped him put twenty copies on walls and shop windows.

Three days passed. Nobody called.

On Thursday evening, the doorbell rang. A girl from another school stood there with a bag.

"Are you Emir?" she asked. "I found this on our balcony. The tail is broken, but I kept all the pieces."

She opened the bag. Inside was the blue kite, with every piece of the yellow tail.

"Why did you keep it?" Emir asked.

The girl shrugged. "Somebody drew it on a poster," she said. "You only draw something like that if it matters."

They fixed the tail together at the kitchen table. On Saturday, two people stood on the hill instead of one.`,
    glossary: [
      { word: 'kite', definitionEn: 'a toy on a string that flies in the wind', translationTr: 'uçurtma', example: 'The kite was blue.' },
      { word: 'string', definitionEn: 'a thin rope', translationTr: 'ip', example: 'The string broke.' },
      { word: 'windy', definitionEn: 'with a lot of wind', translationTr: 'rüzgârlı', example: 'One windy afternoon...' },
      { word: 'poster', definitionEn: 'a large paper with a message on a wall', translationTr: 'afiş, ilan', example: 'He made a poster.' },
      { word: 'balcony', definitionEn: 'a small outside floor on a flat', translationTr: 'balkon', example: 'I found this on our balcony.' },
      { word: 'pieces', definitionEn: 'the parts of something broken', translationTr: 'parçalar', example: 'I kept all the pieces.' },
      { word: 'shrugged', definitionEn: 'moved the shoulders up to say "I don’t know"', translationTr: 'omuz silkti', example: 'The girl shrugged.' },
    ],
    questions: [
      { prompt: 'Who gave Emir the kite?', options: ['His sister', 'His grandfather', 'A girl from another school', 'His teacher'], correctIndex: 1 },
      { prompt: 'How did Emir try to find the kite?', options: ['He asked the police', 'He searched the roofs', 'He made posters with his phone number', 'He bought a new one'], correctIndex: 2 },
      { prompt: 'Why did the girl keep the broken kite?', options: ['She wanted to fly it', 'She saw it mattered to somebody', 'Her mother told her to', 'She wanted money'], correctIndex: 1 },
      { prompt: 'What does the last sentence mean?', options: ['Emir now has a friend', 'The hill was crowded', 'His sister came too', 'The kite flew away again'], correctIndex: 0 },
    ],
  },
];
