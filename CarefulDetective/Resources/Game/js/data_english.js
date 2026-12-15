(function (global) {
  'use strict';

  const CD = (global.CD = global.CD || {});

  const ENGLISH_MODES = [
    {
      id: 'listen_catch',
      name: '听音捉单词',
      emoji: '🎧',
      bg: '#FFEDD5',
      tip: '听纯正离线美式发音，仔细辨别尾音（如 cat / cap），抓住正确单词！',
      pill: '磨耳朵 · 细心辨音'
    },
    {
      id: 'letter_twins',
      name: 'b/d 双胞胎字母',
      emoji: '🔤',
      bg: '#FEF3C7',
      tip: '专治 7 岁最容易看反的 b/d、p/q、m/n 字母粗心！',
      pill: '防字母混淆特训'
    },
    {
      id: 'word_builder',
      name: '魔法字母拼拼乐',
      emoji: '✨',
      bg: '#DBEAFE',
      tip: '看图听读音，把字母泡泡按顺序拼成单词，边拼边练自然拼读！',
      pill: '自然拼读 · Phonics'
    },
    {
      id: 'en_orders',
      name: '英语小指令大挑战',
      emoji: '🦜',
      bg: '#DCFCE7',
      tip: '听懂“数量 + 颜色 + 物品”（如 Two Blue Stars），英语和细心双丰收！',
      pill: '英语听力 + 细节抓捕'
    }
  ];

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  // 72 Curated 7-year-old Core Vocabulary Words with Phonics & Confusable Traps
  const VOCAB = [
    // Animals
    { word: 'cat', cn: '小猫', emoji: '🐱', theme: 'animal', phonics: 'c - a - t', sentence: 'It is a cute cat.', traps: ['cap', 'hat', 'dog'] },
    { word: 'dog', cn: '小狗', emoji: '🐶', theme: 'animal', phonics: 'd - o - g', sentence: 'I have a happy dog.', traps: ['duck', 'pig', 'frog'] },
    { word: 'duck', cn: '小鸭', emoji: '🦆', theme: 'animal', phonics: 'd - u - ck', sentence: 'The yellow duck can swim.', traps: ['dog', 'bird', 'frog'] },
    { word: 'pig', cn: '小猪', emoji: '🐷', theme: 'animal', phonics: 'p - i - g', sentence: 'The pink pig likes apples.', traps: ['pen', 'dog', 'big'] },
    { word: 'bird', cn: '小鸟', emoji: '🐦', theme: 'animal', phonics: 'b - ir - d', sentence: 'A blue bird is singing.', traps: ['bear', 'bee', 'duck'] },
    { word: 'bear', cn: '小熊', emoji: '🐻', theme: 'animal', phonics: 'b - ear', sentence: 'The brown bear loves honey.', traps: ['bird', 'pear', 'bee'] },
    { word: 'bee', cn: '蜜蜂', emoji: '🐝', theme: 'animal', phonics: 'b - ee', sentence: 'A busy bee is flying.', traps: ['bed', 'bear', 'tree'] },
    { word: 'fish', cn: '小鱼', emoji: '🐠', theme: 'animal', phonics: 'f - i - sh', sentence: 'The fish swims in water.', traps: ['frog', 'fox', 'five'] },
    { word: 'frog', cn: '青蛙', emoji: '🐸', theme: 'animal', phonics: 'f - r - o - g', sentence: 'The green frog can jump.', traps: ['fox', 'fish', 'dog'] },
    { word: 'fox', cn: '狐狸', emoji: '🦊', theme: 'animal', phonics: 'f - o - x', sentence: 'Look at the clever fox.', traps: ['box', 'frog', 'six'] },
    { word: 'lion', cn: '狮子', emoji: '🦁', theme: 'animal', phonics: 'l - i - o - n', sentence: 'The lion is very strong.', traps: ['tiger', 'panda', 'bear'] },
    { word: 'panda', cn: '熊猫', emoji: '🐼', theme: 'animal', phonics: 'p - an - da', sentence: 'The panda eats bamboo.', traps: ['bear', 'pig', 'pencil'] },
    { word: 'rabbit', cn: '兔子', emoji: '🐰', theme: 'animal', phonics: 'r - ab - bit', sentence: 'The white rabbit hops fast.', traps: ['red', 'robot', 'bear'] },
    { word: 'tiger', cn: '老虎', emoji: '🐯', theme: 'animal', phonics: 't - i - ger', sentence: 'The tiger runs fast.', traps: ['lion', 'tree', 'two'] },
    { word: 'monkey', cn: '猴子', emoji: '🐵', theme: 'animal', phonics: 'm - on - key', sentence: 'The monkey likes bananas.', traps: ['moon', 'milk', 'mouse'] },
    { word: 'cow', cn: '奶牛', emoji: '🐮', theme: 'animal', phonics: 'c - ow', sentence: 'The cow gives us milk.', traps: ['cat', 'cup', 'car'] },

    // Fruits & Food
    { word: 'apple', cn: '苹果', emoji: '🍎', theme: 'food', phonics: 'a - pp - le', sentence: 'An apple a day!', traps: ['pear', 'peach', 'banana'] },
    { word: 'banana', cn: '香蕉', emoji: '🍌', theme: 'food', phonics: 'ba - na - na', sentence: 'I like yellow bananas.', traps: ['apple', 'bread', 'ball'] },
    { word: 'pear', cn: '雪梨', emoji: '🍐', theme: 'food', phonics: 'p - ear', sentence: 'This pear is sweet.', traps: ['bear', 'peach', 'pen'] },
    { word: 'orange', cn: '橘子', emoji: '🍊', theme: 'food', phonics: 'o - range', sentence: 'Eat a juicy orange.', traps: ['apple', 'egg', 'grape'] },
    { word: 'grape', cn: '葡萄', emoji: '🍇', theme: 'food', phonics: 'g - r - a - pe', sentence: 'Purple grapes are yummy.', traps: ['green', 'pear', 'apple'] },
    { word: 'cake', cn: '蛋糕', emoji: '🎂', theme: 'food', phonics: 'c - a - ke', sentence: 'Happy birthday cake!', traps: ['cup', 'car', 'cat'] },
    { word: 'milk', cn: '牛奶', emoji: '🥛', theme: 'food', phonics: 'm - i - l - k', sentence: 'Drink warm milk.', traps: ['moon', 'monkey', 'cake'] },
    { word: 'egg', cn: '鸡蛋', emoji: '🥚', theme: 'food', phonics: 'e - gg', sentence: 'I eat an egg for breakfast.', traps: ['eye', 'ear', 'eight'] },
    { word: 'bread', cn: '面包', emoji: '🍞', theme: 'food', phonics: 'b - r - ea - d', sentence: 'Soft warm bread.', traps: ['bed', 'red', 'bear'] },
    { word: 'ice cream', cn: '冰淇淋', emoji: '🍦', theme: 'food', phonics: 'ice - cream', sentence: 'Sweet cold ice cream!', traps: ['cake', 'milk', 'apple'] },

    // School & Daily Objects
    { word: 'pen', cn: '钢笔', emoji: '🖊️', theme: 'school', phonics: 'p - e - n', sentence: 'This is my blue pen.', traps: ['pencil', 'pig', 'pan'] },
    { word: 'pencil', cn: '铅笔', emoji: '✏️', theme: 'school', phonics: 'p - en - cil', sentence: 'Write with a pencil.', traps: ['pen', 'panda', 'book'] },
    { word: 'book', cn: '书本', emoji: '📖', theme: 'school', phonics: 'b - oo - k', sentence: 'Read a good book.', traps: ['box', 'bag', 'ball'] },
    { word: 'bag', cn: '书包', emoji: '🎒', theme: 'school', phonics: 'b - a - g', sentence: 'Pack your school bag.', traps: ['bed', 'box', 'bus'] },
    { word: 'ruler', cn: '尺子', emoji: '📏', theme: 'school', phonics: 'r - u - ler', sentence: 'Use a long ruler.', traps: ['red', 'rabbit', 'book'] },
    { word: 'box', cn: '盒子', emoji: '📦', theme: 'object', phonics: 'b - o - x', sentence: 'Open the mystery box.', traps: ['fox', 'book', 'bus'] },
    { word: 'bed', cn: '小床', emoji: '🛏️', theme: 'object', phonics: 'b - e - d', sentence: 'Go to bed early.', traps: ['red', 'bee', 'bag'] },
    { word: 'cup', cn: '杯子', emoji: '☕', theme: 'object', phonics: 'c - u - p', sentence: 'A cup of water.', traps: ['cap', 'cat', 'car'] },
    { word: 'cap', cn: '鸭舌帽', emoji: '🧢', theme: 'clothes', phonics: 'c - a - p', sentence: 'Wear a cool cap.', traps: ['cat', 'cup', 'hat'] },
    { word: 'hat', cn: '帽子', emoji: '👒', theme: 'clothes', phonics: 'h - a - t', sentence: 'A detective hat!', traps: ['cat', 'cap', 'hand'] },
    { word: 'ball', cn: '皮球', emoji: '⚽', theme: 'object', phonics: 'b - a - ll', sentence: 'Kick the ball.', traps: ['book', 'bus', 'box'] },
    { word: 'bus', cn: '公交车', emoji: '🚌', theme: 'vehicle', phonics: 'b - u - s', sentence: 'Take the school bus.', traps: ['box', 'car', 'bug'] },
    { word: 'car', cn: '小汽车', emoji: '🚗', theme: 'vehicle', phonics: 'c - ar', sentence: 'A fast red car.', traps: ['cat', 'cup', 'star'] },
    { word: 'train', cn: '火车', emoji: '🚂', theme: 'vehicle', phonics: 't - r - ai - n', sentence: 'The train goes choo-choo.', traps: ['tree', 'rain', 'car'] },
    { word: 'ship', cn: '轮船', emoji: '🚢', theme: 'vehicle', phonics: 'sh - i - p', sentence: 'A big ship on the sea.', traps: ['sheep', 'shoe', 'fish'] },
    { word: 'clock', cn: '时钟', emoji: '⏰', theme: 'object', phonics: 'cl - o - ck', sentence: 'Check the clock!', traps: ['cloud', 'cup', 'book'] },

    // Nature & Weather
    { word: 'sun', cn: '太阳', emoji: '☀️', theme: 'nature', phonics: 's - u - n', sentence: 'The bright warm sun.', traps: ['star', 'six', 'bus'] },
    { word: 'moon', cn: '月亮', emoji: '🌙', theme: 'nature', phonics: 'm - oo - n', sentence: 'See the yellow moon.', traps: ['milk', 'monkey', 'sun'] },
    { word: 'star', cn: '星星', emoji: '⭐', theme: 'nature', phonics: 's - t - ar', sentence: 'Twinkle little star.', traps: ['sun', 'car', 'tree'] },
    { word: 'tree', cn: '大树', emoji: '🌳', theme: 'nature', phonics: 't - r - ee', sentence: 'A tall green tree.', traps: ['three', 'train', 'bee'] },
    { word: 'flower', cn: '花朵', emoji: '🌸', theme: 'nature', phonics: 'fl - ow - er', sentence: 'A pretty pink flower.', traps: ['frog', 'fish', 'tree'] },
    { word: 'rain', cn: '下雨', emoji: '🌧️', theme: 'nature', phonics: 'r - ai - n', sentence: 'Rain falls from clouds.', traps: ['train', 'red', 'rainbow'] },
    { word: 'cloud', cn: '白云', emoji: '☁️', theme: 'nature', phonics: 'cl - ou - d', sentence: 'A soft white cloud.', traps: ['clock', 'cow', 'rain'] },

    // Body
    { word: 'eye', cn: '眼睛', emoji: '👁️', theme: 'body', phonics: 'eye', sentence: 'Look with careful eyes!', traps: ['ear', 'egg', 'nose'] },
    { word: 'ear', cn: '耳朵', emoji: '👂', theme: 'body', phonics: 'ear', sentence: 'Listen with your ears.', traps: ['eye', 'bear', 'pear'] },
    { word: 'nose', cn: '鼻子', emoji: '👃', theme: 'body', phonics: 'n - o - se', sentence: 'Touch your nose.', traps: ['mouth', 'eye', 'nine'] },
    { word: 'hand', cn: '小手', emoji: '✋', theme: 'body', phonics: 'h - a - n - d', sentence: 'Wash your hands.', traps: ['hat', 'head', 'foot'] },
    { word: 'foot', cn: '小脚', emoji: '🦶', theme: 'body', phonics: 'f - oo - t', sentence: 'Stamp your foot.', traps: ['fish', 'book', 'hand'] },

    // Colors & Numbers
    { word: 'red', cn: '红色', emoji: '🔴', theme: 'color', phonics: 'r - e - d', sentence: 'A bright red apple.', traps: ['bed', 'blue', 'green'] },
    { word: 'blue', cn: '蓝色', emoji: '🔵', theme: 'color', phonics: 'b - l - ue', sentence: 'The sky is blue.', traps: ['black', 'red', 'green'] },
    { word: 'green', cn: '绿色', emoji: '🟢', theme: 'color', phonics: 'g - r - ee - n', sentence: 'Green leaves on the tree.', traps: ['grape', 'blue', 'yellow'] },
    { word: 'yellow', cn: '黄色', emoji: '🟡', theme: 'color', phonics: 'y - el - low', sentence: 'A sunny yellow star.', traps: ['green', 'red', 'blue'] },
    { word: 'three', cn: '数字三', emoji: '3️⃣', theme: 'number', phonics: 'th - r - ee', sentence: 'One, two, three!', traps: ['tree', 'two', 'ten'] },
    { word: 'five', cn: '数字五', emoji: '5️⃣', theme: 'number', phonics: 'f - i - ve', sentence: 'Give me five!', traps: ['fish', 'four', 'nine'] },
    { word: 'six', cn: '数字六', emoji: '6️⃣', theme: 'number', phonics: 's - i - x', sentence: 'Six little stars.', traps: ['fox', 'box', 'seven'] },
    { word: 'ten', cn: '数字十', emoji: '🔟', theme: 'number', phonics: 't - e - n', sentence: 'Count from one to ten.', traps: ['pen', 'two', 'three'] }
  ];

  const VOCAB_BY_WORD = {};
  VOCAB.forEach(function (v) { VOCAB_BY_WORD[v.word] = v; });

  // Mode 1: Listen & Catch (with sound-alike/look-alike distractors!)
  function makeListenCatchQuestion(item, idx) {
    const chosen = [item];
    const trapList = (item.traps || []).map(function (w) { return VOCAB_BY_WORD[w]; }).filter(Boolean);
    trapList.forEach(function (t) {
      if (chosen.length < 4 && !chosen.some(function (x) { return x.word === t.word; })) {
        chosen.push(t);
      }
    });
    const fallbackPool = shuffle(VOCAB);
    for (let i = 0; i < fallbackPool.length && chosen.length < 4; i++) {
      const f = fallbackPool[i];
      if (!chosen.some(function (x) { return x.word === f.word; })) {
        chosen.push(f);
      }
    }

    return {
      id: 'en_listen_' + item.word + '_' + idx,
      subject: 'english',
      mode: 'listen_catch',
      badge: 'English · 听音捉单词',
      carelessType: 'en_detail',
      kind: 'en_listen',
      audioText: item.word,
      audioSentence: item.sentence,
      phonics: item.phonics,
      promptRuby: '仔(zǐ)细(xì)听(tīng)发(fā)音(yīn)（可(kě)点(diǎn)喇(lǎ)叭(ba)重(chóng)听(tīng)），选(xuǎn)出(chū)听(tīng)到(dào)的(de)单(dān)词(cí)！',
      options: shuffle(chosen).map(function (c) {
        return {
          value: c.word,
          label: c.word,
          emoji: c.emoji,
          sub: c.cn,
          isEnCard: true
        };
      }),
      answer: item.word,
      hint: '再听一遍首尾音！正确答案是 ' + item.word + '（' + item.cn + '），自然拼读：' + item.phonics + '。',
      summary: '英语听辨：' + item.word + '（' + item.cn + '）'
    };
  }

  // Mode 2: b / d / p / q / m / n Lookalike Letter Twins (16 curated items!)
  const LETTER_TWINS_BANK = [
    { id: 'en_lt_1', word: 'dog', cn: '小狗', emoji: '🐶', blankIdx: 0, choices: ['d', 'b', 'p', 'q'], tip: '口诀：小肚子朝左是 d（dog 小狗）！千万别写成 bog 哦！' },
    { id: 'en_lt_2', word: 'duck', cn: '小鸭', emoji: '🦆', blankIdx: 0, choices: ['d', 'b', 'p', 'q'], tip: '小鸭 duck 开头是 d，小肚子朝左！' },
    { id: 'en_lt_3', word: 'bee', cn: '蜜蜂', emoji: '🐝', blankIdx: 0, choices: ['b', 'd', 'p', 'q'], tip: '口诀：小肚子朝右是 b（bee 蜜蜂）！' },
    { id: 'en_lt_4', word: 'bird', cn: '小鸟', emoji: '🐦', blankIdx: 0, choices: ['b', 'd', 'p', 'q'], tip: '小鸟 bird 开头是 b，结尾才是 d！一前一后别搞反！' },
    { id: 'en_lt_5', word: 'bed', cn: '小床', emoji: '🛏️', blankIdx: 2, choices: ['d', 'b', 'p', 'q'], tip: '妙招：bed 长得就像一张小床！左边床头是 b，右边床尾是 d！' },
    { id: 'en_lt_6', word: 'book', cn: '书本', emoji: '📖', blankIdx: 0, choices: ['b', 'd', 'p', 'q'], tip: '书本 book 开头是 b（小肚子朝右）！' },
    { id: 'en_lt_7', word: 'bag', cn: '书包', emoji: '🎒', blankIdx: 0, choices: ['b', 'd', 'p', 'q'], tip: '书包 bag 开头是 b，不是 d 哦！' },
    { id: 'en_lt_8', word: 'pig', cn: '小猪', emoji: '🐷', blankIdx: 0, choices: ['p', 'q', 'b', 'd'], tip: '口诀：圆头在右上是 p（pig 小猪），圆头在左上是 q！' },
    { id: 'en_lt_9', word: 'pen', cn: '钢笔', emoji: '🖊️', blankIdx: 0, choices: ['p', 'q', 'b', 'd'], tip: '钢笔 pen 开头是 p（腿往下伸、圆头朝右）！' },
    { id: 'en_lt_10', word: 'apple', cn: '苹果', emoji: '🍎', blankIdx: 1, choices: ['p', 'q', 'b', 'd'], tip: '苹果 a-p-p-l-e 里面是两个 p，不是 q 也不是 b！' },
    { id: 'en_lt_11', word: 'panda', cn: '熊猫', emoji: '🐼', blankIdx: 0, choices: ['p', 'q', 'b', 'd'], tip: '熊猫 panda 开头是 p，发 /p/ 的音！' },
    { id: 'en_lt_12', word: 'ball', cn: '皮球', emoji: '⚽', blankIdx: 0, choices: ['b', 'd', 'p', 'q'], tip: '皮球 ball 开头是 b，发 /b/ 的音！' },
    { id: 'en_lt_13', word: 'bus', cn: '公交车', emoji: '🚌', blankIdx: 0, choices: ['b', 'd', 'p', 'q'], tip: '公交车 bus 开头是 b，小肚子朝右！' },
    { id: 'en_lt_14', word: 'red', cn: '红色', emoji: '🔴', blankIdx: 2, choices: ['d', 'b', 'p', 'q'], tip: '红色 r-e-d 结尾是 d（小肚子朝左），不是 b！' },
    { id: 'en_lt_15', word: 'milk', cn: '牛奶', emoji: '🥛', blankIdx: 0, choices: ['m', 'n', 'w', 'u'], tip: '牛奶 milk 开头是两扇门的 m，不是一扇门的 n！' },
    { id: 'en_lt_16', word: 'nose', cn: '鼻子', emoji: '👃', blankIdx: 0, choices: ['n', 'm', 'u', 'h'], tip: '鼻子 nose 开头是一扇门的 n！' }
  ];

  function toLetterTwinQuestion(item) {
    const chars = item.word.split('');
    const missing = chars[item.blankIdx];
    const masked = chars.map(function (c, i) { return i === item.blankIdx ? '_' : c; }).join(' ');
    return {
      id: item.id,
      subject: 'english',
      mode: 'letter_twins',
      badge: 'English · b/d 双胞胎字母',
      carelessType: 'en_detail',
      kind: 'en_letter_twin',
      audioText: item.word,
      emoji: item.emoji,
      cn: item.cn,
      maskedWord: masked,
      fullWord: item.word,
      promptRuby: '马(mǎ)虎(hu)怪(guài)藏(cáng)走(zǒu)了(le)一(yī)个(gè)字(zì)母(mǔ)，看(kàn)清(qīng)方(fāng)向(xiàng)选(xuǎn)出(chū)正(zhèng)确(què)字(zì)母(mǔ)！',
      options: shuffle(item.choices).map(function (ch) { return { value: ch, label: ch }; }),
      answer: missing,
      hint: item.tip,
      summary: '英语字母辨形：' + item.word + '（注意字母 ' + missing + '）'
    };
  }

  // Mode 3: Phonics Spelling Builder
  const SPELL_WORDS = VOCAB.filter(function (v) {
    return /^[a-z]{3,5}$/.test(v.word);
  });

  function makeWordBuilderQuestion(item, idx) {
    const letters = item.word.split('');
    const indexed = letters.map(function (ch, i) { return { id: String(i), ch: ch }; });
    let mixed = shuffle(indexed);
    if (mixed.map(function (m) { return m.ch; }).join('') === item.word) {
      const tmp = mixed[0];
      mixed[0] = mixed[mixed.length - 1];
      mixed[mixed.length - 1] = tmp;
    }
    return {
      id: 'en_spell_' + item.word + '_' + idx,
      subject: 'english',
      mode: 'word_builder',
      badge: 'English · 魔法字母拼拼乐',
      carelessType: 'en_detail',
      kind: 'en_builder',
      audioText: item.word,
      audioSentence: item.sentence,
      emoji: item.emoji,
      cn: item.cn,
      phonics: item.phonics,
      word: item.word,
      pool: mixed,
      promptRuby: '看(kàn)图(tú)听(tīng)读(dú)音(yīn)，按(àn)顺(shùn)序(xù)点(diǎn)击(jī)字(zì)母(mǔ)拼(pīn)出(chū)单(dān)词(cí)！',
      hint: '跟着自然拼读念一遍：' + item.phonics + ' → ' + item.word + '（' + item.cn + '）！',
      summary: '英语拼写：' + item.word + '（' + item.cn + '）'
    };
  }

  // Mode 4: English Mini-Orders ("Find TWO BLUE stars!" — English + Carefulness Combo!)
  function makeEnglishOrderQuestion(idx) {
    const counts = [
      { n: 1, word: 'ONE', cn: '1 个' },
      { n: 2, word: 'TWO', cn: '2 个' },
      { n: 3, word: 'THREE', cn: '3 个' }
    ];
    const colors = [
      { id: 'red', word: 'RED', cn: '红色', hex: '#EF4444' },
      { id: 'blue', word: 'BLUE', cn: '蓝色', hex: '#3B82F6' },
      { id: 'green', word: 'GREEN', cn: '绿色', hex: '#22C55E' },
      { id: 'yellow', word: 'YELLOW', cn: '黄色', hex: '#F59E0B' }
    ];
    const shapes = [
      { id: 'star', singular: 'star', plural: 'stars', cn: '星星' },
      { id: 'circle', singular: 'circle', plural: 'circles', cn: '圆圈' },
      { id: 'triangle', singular: 'triangle', plural: 'triangles', cn: '三角形' },
      { id: 'square', singular: 'square', plural: 'squares', cn: '正方形' }
    ];

    const c = counts[randInt(0, counts.length - 1)];
    const col = colors[randInt(0, colors.length - 1)];
    const sh = shapes[randInt(0, shapes.length - 1)];

    const otherCol = colors.filter(function (x) { return x.id !== col.id; })[randInt(0, 2)];
    const otherCnt = counts.filter(function (x) { return x.n !== c.n; })[randInt(0, 1)];
    const otherSh = shapes.filter(function (x) { return x.id !== sh.id; })[randInt(0, 2)];

    const noun = c.n === 1 ? sh.singular : sh.plural;
    const command = 'Find ' + c.word + ' ' + col.word + ' ' + noun + '!';

    const cards = [
      { value: 'correct', count: c.n, color: col, shape: sh },
      { value: 'wrong_color', count: c.n, color: otherCol, shape: sh },
      { value: 'wrong_count', count: otherCnt.n, color: col, shape: sh },
      { value: 'wrong_shape', count: c.n, color: col, shape: otherSh }
    ];

    return {
      id: 'en_order_' + c.n + '_' + col.id + '_' + sh.id + '_' + idx,
      subject: 'english',
      mode: 'en_orders',
      badge: 'English · 英语小指令',
      carelessType: 'en_detail',
      kind: 'en_order',
      audioText: command,
      commandText: command,
      promptRuby: '听(tīng)清(qīng)英(yīng)语(yǔ)指(zhǐ)令(lìng)里(lǐ)的(de)[[数(shù)量(liàng)、颜(yán)色(sè)和(hé)形(xíng)状(zhuàng)]]，选(xuǎn)出(chū)完(wán)全(quán)符(fú)合(hé)的(de)卡(kǎ)片(piàn)！',
      orderCards: shuffle(cards),
      answer: 'correct',
      hint: '指令意思是：找出【' + c.cn + ' ' + col.cn + '的 ' + sh.cn + '】(' + c.word + ' ' + col.word + ' ' + noun + ')，三个条件都要对得上哦！',
      summary: '英语指令：' + command + '（' + c.cn + col.cn + sh.cn + '）'
    };
  }

  function generateSession(modeId, count) {
    const n = count || 6;
    if (modeId === 'listen_catch') {
      return shuffle(VOCAB).slice(0, n).map(makeListenCatchQuestion);
    }
    if (modeId === 'letter_twins') {
      return shuffle(LETTER_TWINS_BANK).slice(0, n).map(toLetterTwinQuestion);
    }
    if (modeId === 'word_builder') {
      return shuffle(SPELL_WORDS).slice(0, n).map(makeWordBuilderQuestion);
    }
    if (modeId === 'en_orders') {
      const out = [];
      for (let i = 0; i < n; i++) out.push(makeEnglishOrderQuestion(i));
      return out;
    }
    // Mixed English session
    return [
      makeListenCatchQuestion(shuffle(VOCAB)[0], 0),
      toLetterTwinQuestion(shuffle(LETTER_TWINS_BANK)[0]),
      makeWordBuilderQuestion(shuffle(SPELL_WORDS)[0], 1),
      makeEnglishOrderQuestion(2),
      makeListenCatchQuestion(shuffle(VOCAB)[1], 3)
    ].slice(0, n);
  }

  CD.EnglishData = {
    MODES: ENGLISH_MODES,
    VOCAB,
    LETTER_TWINS_BANK,
    SPELL_WORDS,
    generateSession,
    makeListenCatchQuestion,
    toLetterTwinQuestion,
    makeWordBuilderQuestion,
    makeEnglishOrderQuestion
  };
})(typeof window !== 'undefined' ? window : globalThis);
