'use strict';

// Pre-A1: present tense, three to six words per sentence, everything the child
// can already picture. Roughly 40-80 words per text.
module.exports = [
  {
    slug: 'the-cat-and-the-box',
    title: 'The Cat and the Box',
    cefrLevel: 'preA1',
    kind: 'story',
    themes: ['animals', 'home'],
    coverEmoji: '🐱',
    body: `Mia is a cat. Mia is small and grey.

Mia sees a box. The box is big and brown.

Mia jumps in the box. She is happy.

Her friend Tom comes. Tom is a dog.

"Where is Mia?" says Tom.

Mia laughs in the box. "I am here!"`,
    glossary: [
      { word: 'cat', definitionEn: 'a small animal that says meow', translationTr: 'kedi', example: 'Mia is a cat.' },
      { word: 'box', definitionEn: 'a container made of paper or wood', translationTr: 'kutu', example: 'The box is big.' },
      { word: 'jumps', definitionEn: 'moves quickly up into the air', translationTr: 'zıplar', example: 'Mia jumps in the box.' },
      { word: 'happy', definitionEn: 'feeling good and smiling', translationTr: 'mutlu', example: 'She is happy.' },
      { word: 'friend', definitionEn: 'someone you like and play with', translationTr: 'arkadaş', example: 'Tom is her friend.' },
      { word: 'laughs', definitionEn: 'makes a happy sound', translationTr: 'güler', example: 'Mia laughs in the box.' },
    ],
    questions: [
      { prompt: 'What is Mia?', options: ['A dog', 'A cat', 'A box', 'A boy'], correctIndex: 1 },
      { prompt: 'Where does Mia jump?', options: ['In the box', 'On the bed', 'In the car', 'On a tree'], correctIndex: 0 },
      { prompt: 'How does Mia feel?', options: ['Sad', 'Angry', 'Happy', 'Tired'], correctIndex: 2 },
    ],
  },
  {
    slug: 'my-red-bike',
    title: 'My Red Bike',
    cefrLevel: 'preA1',
    kind: 'story',
    themes: ['family', 'everyday life'],
    coverEmoji: '🚲',
    body: `I have a bike. My bike is red.

I ride my bike to the park.

My mum runs with me. "Go, go, go!" she says.

The sun is hot. The grass is green.

I stop under a tree. I drink water.

Then I ride home. I am fast!`,
    glossary: [
      { word: 'bike', definitionEn: 'a machine with two wheels that you ride', translationTr: 'bisiklet', example: 'My bike is red.' },
      { word: 'ride', definitionEn: 'to sit on something and move with it', translationTr: 'binmek, sürmek', example: 'I ride my bike.' },
      { word: 'park', definitionEn: 'a green place where children play', translationTr: 'park', example: 'I go to the park.' },
      { word: 'grass', definitionEn: 'the green plants on the ground', translationTr: 'çimen', example: 'The grass is green.' },
      { word: 'drink', definitionEn: 'to put water in your mouth', translationTr: 'içmek', example: 'I drink water.' },
      { word: 'fast', definitionEn: 'moving very quickly', translationTr: 'hızlı', example: 'I am fast!' },
    ],
    questions: [
      { prompt: 'What colour is the bike?', options: ['Blue', 'Green', 'Red', 'Black'], correctIndex: 2 },
      { prompt: 'Who runs with the child?', options: ['A dog', 'Mum', 'A friend', 'Dad'], correctIndex: 1 },
      { prompt: 'What does the child drink?', options: ['Milk', 'Juice', 'Tea', 'Water'], correctIndex: 3 },
    ],
  },
  {
    slug: 'ten-little-ducks',
    title: 'Ten Little Ducks',
    cefrLevel: 'preA1',
    kind: 'story',
    themes: ['animals', 'numbers'],
    coverEmoji: '🦆',
    body: `Ten little ducks are on the lake.

The water is cold. The ducks are warm.

Five ducks swim to the left.

Five ducks swim to the right.

Mother Duck calls: "Come back!"

Ten little ducks swim to Mother Duck. Now they are all together.`,
    glossary: [
      { word: 'ducks', definitionEn: 'birds that swim on water', translationTr: 'ördekler', example: 'Ten little ducks are on the lake.' },
      { word: 'lake', definitionEn: 'a big area of water with land around it', translationTr: 'göl', example: 'The ducks are on the lake.' },
      { word: 'cold', definitionEn: 'not warm', translationTr: 'soğuk', example: 'The water is cold.' },
      { word: 'swim', definitionEn: 'to move through water', translationTr: 'yüzmek', example: 'Five ducks swim.' },
      { word: 'calls', definitionEn: 'says something in a loud voice', translationTr: 'seslenir', example: 'Mother Duck calls.' },
      { word: 'together', definitionEn: 'with each other, in one group', translationTr: 'birlikte', example: 'They are all together.' },
    ],
    questions: [
      { prompt: 'How many ducks are on the lake?', options: ['Five', 'Ten', 'Two', 'Twenty'], correctIndex: 1 },
      { prompt: 'How is the water?', options: ['Cold', 'Hot', 'Warm', 'Dirty'], correctIndex: 0 },
      { prompt: 'Who calls the ducks?', options: ['A boy', 'A dog', 'Mother Duck', 'A fish'], correctIndex: 2 },
    ],
  },
];
