(function (global) {
  'use strict';

  const CD = (global.CD = global.CD || {});

  const CASES = [
    {
      id: 'case_cake',
      title: '草莓蛋糕失窃案',
      emoji: '🍰',
      bg: '#FCE7F3',
      desc: '森林甜品店的大蛋糕不见了！结合语文线索、算术账本和英语密码抓住马虎怪！',
      introRuby: '甜(tián)品(pǐn)店(diàn)的(de)草(cǎo)莓(méi)蛋(dàn)糕(gāo)神(shén)秘(mì)消(xiāo)失(shī)！豆(dòu)豆(dòu)探(tàn)长(zhǎng)请(qǐng)你(nǐ)连(lián)闯(chuǎng) 5 关(guān)，找(zhǎo)出(chū)马(mǎ)虎(hu)怪(guài)的(de)藏(cáng)身(shēn)处(chù)！',
      steps: [
        { subject: 'chinese', mode: 'reading_micro', story: '线索 1/5：仔细读店长留下的字条，别漏掉关键细节！' },
        { subject: 'math', mode: 'sign_trap', story: '线索 2/5：核对甜品店账本，小心马虎怪涂改加减号！' },
        { subject: 'english', mode: 'listen_catch', story: '线索 3/5：目击者小鹦鹉用英语报出了一个线索词！' },
        { subject: 'math', mode: 'clock_detective', story: '线索 4/5：看看监控里的挂钟，确认案发准确时间！' },
        { subject: 'math', mode: 'queue_master', story: '终极线索 5/5：在排队的小动物里锁定马虎怪的位置！' }
      ]
    },
    {
      id: 'case_sports',
      title: '森林运动会迷案',
      emoji: '🏆',
      bg: '#FEF3C7',
      desc: '冠军奖杯被马虎怪偷藏啦！靠跳蛙数轴、英语指令和火眼金睛夺回奖杯！',
      introRuby: '森(sēn)林(lín)运(yùn)动(dòng)会(huì)马(mǎ)上(shàng)开(kāi)始(shǐ)，金(jīn)奖(jiǎng)杯(bēi)却(què)不(bù)见(jiàn)了(le)！快(kuài)举(jǔ)起(qǐ)放(fàng)大(dà)镜(jìng)追(zhuī)踪(zōng)线(xiàn)索(suǒ)吧(ba)！',
      steps: [
        { subject: 'chinese', mode: 'instruction_hunt', story: '线索 1/5：看清裁判员的指示，千万别点错位置！' },
        { subject: 'math', mode: 'frog_line', story: '线索 2/5：跟着小青蛙在数轴上跳跃的方向追踪脚印！' },
        { subject: 'english', mode: 'en_orders', story: '线索 3/5：听懂英语口令，打开运动会密码门！' },
        { subject: 'chinese', mode: 'lookalike_chars', story: '线索 4/5：马虎怪改坏了路标上的汉字，快来修好它！' },
        { subject: 'math', mode: 'teacher_check', story: '终极线索 5/5：抓出马虎怪篡改的计分牌错题，夺回奖杯！' }
      ]
    },
    {
      id: 'case_backpack',
      title: '魔法书包寻宝记',
      emoji: '🎒',
      bg: '#DBEAFE',
      desc: '小熊心爱的文具盒丢了！用点数标勾、b/d 字母锁和阅读推理找回宝贝！',
      introRuby: '小(xiǎo)熊(xióng)的(de)星(xīng)星(xing)文(wén)具(jù)盒(hé)不(bù)见(jiàn)了(le)，快(kuài)用(yòng)细(xì)心(xīn)超(chāo)能(néng)力(lì)帮(bāng)它(tā)寻(xún)回(huí)吧(ba)！',
      steps: [
        { subject: 'chinese', mode: 'reading_micro', story: '线索 1/5：先读失物招领，记住所有特征！' },
        { subject: 'math', mode: 'counter_and_count', story: '线索 2/5：细心数清储物柜线索，一个都不能漏！' },
        { subject: 'english', mode: 'letter_twins', story: '线索 3/5：书包拉链被 b/d 字母锁锁住了，看清方向解锁！' },
        { subject: 'math', mode: 'more_less', story: '线索 4/5：解开“比多比少”小机关，打开暗格！' },
        { subject: 'chinese', mode: 'sentence_fix', story: '终极线索 5/5：把打乱的寻宝口诀排顺，找回文具盒！' }
      ]
    },
    {
      id: 'case_clock',
      title: '钟表店停摆之谜',
      emoji: '⏰',
      bg: '#FFEDD5',
      desc: '森林钟楼大钟突然停啦！认时间、拼英语单词、查加减号重启钟楼！',
      introRuby: '嘀(dī)嗒(dā)嘀(dī)嗒(dā)，森(sēn)林(lín)钟(zhōng)楼(lóu)停(tíng)止(zhǐ)了(le)转(zhuǎn)动(dòng)！快(kuài)和(hé)豆(dòu)豆(dòu)探(tàn)长(zhǎng)一(yī)起(qǐ)修(xiū)复(fù)它(tā)！',
      steps: [
        { subject: 'math', mode: 'clock_detective', story: '线索 1/5：先确认钟楼现在停在几点几分！' },
        { subject: 'chinese', mode: 'lookalike_chars', story: '线索 2/5：修好说明书里被马虎怪换错的形近字！' },
        { subject: 'english', mode: 'word_builder', story: '线索 3/5：拼出英语齿轮密码，给大钟上发条！' },
        { subject: 'math', mode: 'counter_and_count', story: '线索 4/5：核对计数器上的齿轮编号！' },
        { subject: 'math', mode: 'sign_trap', story: '终极线索 5/5：看清符号算对最后一格，重启大钟！' }
      ]
    },
    {
      id: 'case_zoo',
      title: '动物园点名大乱套',
      emoji: '🐼',
      bg: '#DCFCE7',
      desc: '马虎怪把动物门牌全弄乱了！快帮饲养员细心点名、听懂英文名！',
      introRuby: '动(dòng)物(wù)园(yuán)早(zǎo)上(shàng)点(diǎn)名(míng)乱(luàn)成(chéng)一(yī)团(tuán)！只(zhǐ)有(yǒu)最(zuì)细(xì)心(xīn)的(de)小(xiǎo)神(shén)探(tàn)能(néng)整(zhěng)理(lǐ)好(hǎo)！',
      steps: [
        { subject: 'math', mode: 'queue_master', story: '线索 1/5：帮排成一队的小动物数清人数！' },
        { subject: 'english', mode: 'listen_catch', story: '线索 2/5：听懂饲养员喊的英文动物名字！' },
        { subject: 'chinese', mode: 'instruction_hunt', story: '线索 3/5：严格按指令找到对应的小动物！' },
        { subject: 'math', mode: 'teacher_check', story: '线索 4/5：检查饲料清单，找出马虎怪算错的那一项！' },
        { subject: 'english', mode: 'en_orders', story: '终极线索 5/5：完成英语小指令，给小动物们开饭啦！' }
      ]
    },
    {
      id: 'case_parrot',
      title: '英语鹦鹉密信案',
      emoji: '🦜',
      bg: '#EDE9FE',
      desc: '小鹦鹉送来一封三语密信！听音、拼词、改错字、解数轴，抓捕大Boss马虎怪！',
      introRuby: '小(xiǎo)鹦(yīng)鹉(wǔ)叼(diāo)来(lái)一(yī)封(fēng)神(shén)秘(mì)信(xìn)件(jiàn)，里(lǐ)面(miàn)藏(cáng)着(zhe)马(mǎ)虎(hu)怪(guài)老(lǎo)巢(cháo)的(de)地(dì)图(tú)！',
      steps: [
        { subject: 'english', mode: 'letter_twins', story: '线索 1/5：辨别密信上的 b/d/p/q 隐藏字母！' },
        { subject: 'chinese', mode: 'reading_micro', story: '线索 2/5：精读密信小短文，找到关键接头地点！' },
        { subject: 'math', mode: 'frog_line', story: '线索 3/5：沿着数轴地图跳到秘密树洞！' },
        { subject: 'english', mode: 'word_builder', story: '线索 4/5：拼出英文密语，打开树洞大门！' },
        { subject: 'chinese', mode: 'sentence_fix', story: '终极线索 5/5：拼顺神探宣言，彻底抓住马虎怪！' }
      ]
    }
  ];

  function buildCaseQuestions(caseId, mathGrade) {
    const c = CASES.find(function (x) { return x.id === caseId; }) || CASES[0];
    return c.steps.map(function (st, idx) {
      let q;
      if (st.subject === 'math') {
        q = CD.MathData.generateSession(st.mode, 1, mathGrade)[0];
      } else if (st.subject === 'chinese') {
        q = CD.ChineseData.generateSession(st.mode, 1)[0];
      } else {
        q = CD.EnglishData.generateSession(st.mode, 1)[0];
      }
      q.caseStory = st.story;
      q.caseId = c.id;
      q.caseTitle = c.title;
      q.id = c.id + '_step_' + idx + '_' + q.id;
      return q;
    });
  }

  CD.CasesData = {
    CASES,
    buildCaseQuestions
  };
})(typeof window !== 'undefined' ? window : globalThis);
