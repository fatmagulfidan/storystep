'use strict';

// B1: paragraphs with an argument, passive and conditional forms, abstract
// vocabulary. 300-380 words per text.
module.exports = [
  {
    slug: 'the-ant-and-the-grasshopper',
    title: 'The Ant and the Grasshopper',
    cefrLevel: 'B1',
    kind: 'story',
    themes: ['animals', 'fables'],
    coverEmoji: '🐜',
    source: 'Aesop (public domain), retold for B1',
    license: 'Public domain fable, StoryStep adaptation',
    body: `All summer long, the grasshopper sang. He sat on the warmest stone in the field, played his music from morning until the light went orange, and told anyone who passed that life had never been better.

The ants passed constantly. They marched in a thin brown line from the wheat field to their nest, each one carrying a seed twice the size of her head. They did not sing. They did not stop.

"Come and sit with me," the grasshopper called one afternoon. "Why do you work on a day like this?"

One ant put down her seed. "Because a day like this does not last," she said. "Winter is coming, and we will not find a single seed in the snow."

The grasshopper laughed. "Winter is months away. I refuse to spend the best days of my life worrying about the worst ones."

The ant picked up her seed and walked on.

Autumn came quietly, and then it was gone. The field turned grey, the wind grew hard, and one morning the whole world was white. The grasshopper searched for hours and found nothing but frozen stems.

Cold and thin, he made his way to the ants' nest and knocked.

The ants were inside, warm, surrounded by the seeds of a whole summer. They looked at him for a long moment.

"We remember you," said the ant. "You sang while we carried."

"I did," said the grasshopper. "And I would sing again. But I understand now what it cost."

The story is usually told to teach children to work instead of play. That is only half of it. The ant does not enjoy the summer; the grasshopper does not survive the winter. The real lesson is that a good life needs both the song and the seed — and that the time to prepare for a hard season is while the sun is still shining.`,
    glossary: [
      { word: 'grasshopper', definitionEn: 'a green insect that jumps and makes music', translationTr: 'çekirge', example: 'The grasshopper sang all summer.' },
      { word: 'constantly', definitionEn: 'all the time, without stopping', translationTr: 'sürekli', example: 'The ants passed constantly.' },
      { word: 'nest', definitionEn: 'the home an animal or insect builds', translationTr: 'yuva', example: 'They carried seeds to their nest.' },
      { word: 'refuse', definitionEn: 'to say strongly that you will not do something', translationTr: 'reddetmek', example: 'I refuse to worry.' },
      { word: 'frozen', definitionEn: 'made hard by ice and cold', translationTr: 'donmuş', example: 'He found only frozen stems.' },
      { word: 'survive', definitionEn: 'to stay alive through something difficult', translationTr: 'hayatta kalmak', example: 'He did not survive the winter easily.' },
      { word: 'prepare', definitionEn: 'to get ready for something in the future', translationTr: 'hazırlanmak', example: 'Prepare while the sun is shining.' },
      { word: 'cost', definitionEn: 'what you lose or pay for something', translationTr: 'bedel', example: 'I understand what it cost.' },
    ],
    questions: [
      { prompt: 'Why did the ants keep working in the summer?', options: ['They enjoyed carrying seeds', 'They were told to by the queen', 'They knew winter would bring nothing', 'They wanted to avoid the grasshopper'], correctIndex: 2 },
      { prompt: 'What is the grasshopper’s argument in the summer?', options: ['Winter will never come', 'He is too weak to carry seeds', 'The ants have enough for everyone', 'Good days should not be spent worrying'], correctIndex: 3 },
      { prompt: 'How does the grasshopper change by the end?', options: ['He regrets singing at all', 'He still values his song but sees its price', 'He decides to become an ant', 'He blames the ants for his hunger'], correctIndex: 1 },
      { prompt: 'According to the last paragraph, what is the "real lesson"?', options: ['Play is more important than work', 'Work is always better than play', 'A good life needs both song and seed', 'Insects cannot plan ahead'], correctIndex: 2 },
    ],
  },
  {
    slug: 'how-a-volcano-works',
    title: 'How a Volcano Works',
    cefrLevel: 'B1',
    kind: 'nonfiction',
    themes: ['science', 'nature'],
    coverEmoji: '🌋',
    body: `A volcano looks like a mountain, but it is really a door. Behind that door, under enormous pressure, sits some of the hottest material on the planet.

About thirty kilometres below your feet, the rock is so hot that parts of it melt. This liquid rock is called magma, and it is lighter than the solid rock around it. Like oil in water, magma slowly rises. It collects in a space called a magma chamber, a few kilometres under the surface, and there it waits.

The magma does not rise quietly. It carries dissolved gases, in the same way that a bottle of fizzy water carries gas you cannot see. As the magma moves upwards, the pressure on it falls, and those gases begin to form bubbles. The bubbles push. If the rock above is strong enough to hold them, pressure builds for years, sometimes for centuries.

Then the rock breaks, and everything changes in seconds. Gas and magma escape through the opening, and once magma reaches the air it is given a new name: lava.

Not every eruption looks the same, and the difference comes down to how thick the magma is. Thin, runny magma lets gas escape easily, so the lava flows out in slow red rivers — dangerous for buildings, but usually slow enough to walk away from. Thick, sticky magma traps the gas until the pressure is enormous. When that breaks, the eruption is explosive: ash is thrown many kilometres into the sky, and volcanic ash can stop aircraft, cool the climate and cover whole cities.

This is why volcanologists watch volcanoes so closely. They measure tiny earthquakes, they check whether the mountain is swelling by a few centimetres, and they test the gases in the air. None of this can stop an eruption. But it can tell thousands of people to leave, days before the door opens.`,
    glossary: [
      { word: 'pressure', definitionEn: 'the force pushing on something', translationTr: 'basınç', example: 'The magma is under enormous pressure.' },
      { word: 'melt', definitionEn: 'to change from solid into liquid because of heat', translationTr: 'erimek', example: 'The rock is hot enough to melt.' },
      { word: 'magma', definitionEn: 'melted rock under the ground', translationTr: 'magma', example: 'Magma collects in a chamber.' },
      { word: 'dissolved', definitionEn: 'mixed into a liquid so you cannot see it', translationTr: 'çözünmüş', example: 'It carries dissolved gases.' },
      { word: 'erupt', definitionEn: 'to send out lava, ash and gas suddenly', translationTr: 'patlamak (yanardağ)', example: 'Not every eruption looks the same.' },
      { word: 'lava', definitionEn: 'melted rock after it reaches the air', translationTr: 'lav', example: 'The lava flows in red rivers.' },
      { word: 'ash', definitionEn: 'the grey dust left after burning', translationTr: 'kül', example: 'Volcanic ash can stop aircraft.' },
      { word: 'swelling', definitionEn: 'becoming bigger', translationTr: 'şişme, kabarma', example: 'They check whether the mountain is swelling.' },
    ],
    questions: [
      { prompt: 'Why does magma rise towards the surface?', options: ['It is lighter than the rock around it', 'Earthquakes push it upwards', 'The sun heats it', 'Gases pull it down first'], correctIndex: 0 },
      { prompt: 'What is the difference between magma and lava?', options: ['Lava is colder', 'Magma comes from the sea', 'Lava is magma that has reached the air', 'They come from different volcanoes'], correctIndex: 2 },
      { prompt: 'What makes an eruption explosive?', options: ['Very thin, runny magma', 'Thick magma that traps gas', 'Rain falling into the crater', 'A mountain that is too tall'], correctIndex: 1 },
      { prompt: 'What can volcanologists actually do?', options: ['Stop an eruption', 'Make the magma thinner', 'Close the magma chamber', 'Warn people in time to leave'], correctIndex: 3 },
    ],
  },
  {
    slug: 'the-girl-who-fixed-the-radio',
    title: 'The Girl Who Fixed the Radio',
    cefrLevel: 'B1',
    kind: 'story',
    themes: ['technology', 'family'],
    coverEmoji: '📻',
    body: `The radio had been silent for as long as Deniz could remember. It stood on the shelf in her grandmother's kitchen, a heavy wooden box with a cracked dial, and nobody had ever suggested throwing it away.

"It stopped in 1994," her grandmother said, whenever anyone asked. She never said more than that.

Deniz was thirteen and had recently discovered that almost everything could be opened. She had opened a toaster, a bicycle pump and, less successfully, her father's laptop. So one Sunday, while the adults argued about politics in the next room, she took a screwdriver from the drawer and turned the radio around.

Inside was a small city: rows of components, dust like grey snow, and thin wires the colour of boiled sweets. Deniz photographed everything before she touched anything — a habit she had learned the hard way with the laptop.

It took four Sundays. She learned the names of parts she had never heard of and made a list of the ones that looked burnt. A shop in the old market sold her two capacitors for the price of a sandwich, and an old man there showed her, without being asked, how to hold the soldering iron so the smoke went away from her face.

On the fifth Sunday she pushed the button, and the kitchen filled with a voice.

Her grandmother came in fast, drying her hands, and then stopped in the doorway. She stood there through an entire song without speaking.

"Your grandfather used to move the dial while I cooked," she said at last. "He always found the station I liked, and he always pretended it was an accident."

Deniz did not know what to say, so she said nothing, and they listened together until the programme ended.

Later, she wrote in her notebook: *Fixed the radio. Two capacitors, one wire.* She looked at the sentence for a while and then added: *That is not what I fixed.*`,
    glossary: [
      { word: 'silent', definitionEn: 'making no sound at all', translationTr: 'sessiz', example: 'The radio had been silent for years.' },
      { word: 'dial', definitionEn: 'the round part you turn to choose a station', translationTr: 'ayar düğmesi, kadran', example: 'The radio had a cracked dial.' },
      { word: 'components', definitionEn: 'the small parts inside a machine', translationTr: 'parçalar, bileşenler', example: 'Inside were rows of components.' },
      { word: 'capacitors', definitionEn: 'small electronic parts that store electricity', translationTr: 'kondansatörler', example: 'She bought two capacitors.' },
      { word: 'soldering iron', definitionEn: 'a hot tool for joining metal parts', translationTr: 'havya', example: 'He showed her how to hold the soldering iron.' },
      { word: 'habit', definitionEn: 'something you do regularly, almost automatically', translationTr: 'alışkanlık', example: 'It was a habit she had learned.' },
      { word: 'station', definitionEn: 'a radio channel', translationTr: 'radyo istasyonu', example: 'He always found the station she liked.' },
      { word: 'pretended', definitionEn: 'acted as if something were true when it was not', translationTr: 'numara yaptı', example: 'He pretended it was an accident.' },
    ],
    questions: [
      { prompt: 'Why did Deniz photograph the inside of the radio?', options: ['To show her friends', 'To remember where everything went', 'To sell the parts', 'Her grandmother asked her to'], correctIndex: 1 },
      { prompt: 'How did she learn to use the soldering iron?', options: ['From a video', 'From her father', 'From a man in the market', 'From the radio manual'], correctIndex: 2 },
      { prompt: 'Why did the grandmother stand silently in the doorway?', options: ['She was angry about the mess', 'She could not hear the music', 'She wanted to hear the news', 'The sound brought back her husband'], correctIndex: 3 },
      { prompt: 'What does the last line of the notebook mean?', options: ['She repaired more than a machine', 'She wrote down the wrong parts', 'The radio broke again', 'She wanted to fix something else next'], correctIndex: 0 },
    ],
  },
];
