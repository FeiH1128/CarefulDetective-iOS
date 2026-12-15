(function (global) {
  'use strict';

  const CD = (global.CD = global.CD || {});

  const CHINESE_MODES = [
    {
      id: 'reading_micro',
      name: '微阅读小侦探',
      emoji: '📖',
      bg: '#D1FAE5',
      tip: '读懂 2~4 句小短文，抓住时间、数量和“不要/除了”等关键细节！',
      pill: '细心阅读理解 · 带拼音开关'
    },
    {
      id: 'instruction_hunt',
      name: '指令执行官',
      emoji: '🎯',
      bg: '#FEF3C7',
      tip: '看清“从左数/从右数”“不是/除了”，专治不读题就乱点！',
      pill: '审题防漏字特训'
    },
    {
      id: 'lookalike_chars',
      name: '火眼辨形近字',
      emoji: '👀',
      bg: '#DBEAFE',
      tip: '抓出马虎怪偷换的双胞胎字：人/入、晴/睛、喝/渴、己/已！',
      pill: '专治错别字与偏旁粗心'
    },
    {
      id: 'sentence_fix',
      name: '句子顺序大修复',
      emoji: '🧩',
      bg: '#FCE7F3',
      tip: '把打乱的词卡排成通顺完整的句子，边读边检查不漏字！',
      pill: '语感与通读检查'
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

  // 1. Micro Reading Comprehension (16 handcrafted Grade-1 carefulness passages with ruby pinyin)
  const READING_BANK = [
    {
      id: 'cn_read_1',
      passageRuby: '小(xiǎo)兔(tù)去(qù)水(shuǐ)果(guǒ)店(diàn)买(mǎi)东(dōng)西(xi)。它(tā)买(mǎi)了(le) 2 个(gè)红(hóng)苹(píng)果(guǒ)和(hé) 1 根(gēn)香(xiāng)蕉(jiāo)，[[没(méi)有(yǒu)买(mǎi)青(qīng)苹(píng)果(guǒ)]]。',
      promptRuby: '请(qǐng)问(wèn)：小(xiǎo)兔(tù)的(de)篮(lán)子(zi)里(lǐ)装(zhuāng)着(zhe)什(shén)么(me)？',
      options: [
        { value: 'a', label: '🍎🍎🍌（2红苹果 + 1香蕉）' },
        { value: 'b', label: '🍏🍏🍌（2青苹果 + 1香蕉）' },
        { value: 'c', label: '🍎🍏🍌（红青苹果各1 + 1香蕉）' },
        { value: 'd', label: '🍎🍌🍌（1红苹果 + 2香蕉）' }
      ],
      answer: 'a',
      hint: '回头看短文亮起的那句：小兔买了 2 个红苹果和 1 根香蕉，“没有买青苹果”哦！',
      summary: '阅读细节：区分“红苹果”与“没有买青苹果”'
    },
    {
      id: 'cn_read_2',
      passageRuby: '森(sēn)林(lín)失(shī)物(wù)招(zhāo)领(lǐng)：今(jīn)天(tiān)早(zǎo)上(shàng)，小(xiǎo)熊(xióng)在(zài)滑(huá)梯(tī)旁(páng)捡(jiǎn)到(dào)一(yī)个(gè)[[蓝(lán)色(sè)带(dài)星(xīng)星(xing)]]的(de)文(wén)具(jù)盒(hé)，不(bù)是(shì)红(hóng)色(sè)的(de)。',
      promptRuby: '失(shī)主(zhǔ)应(yīng)该(gāi)去(qù)认(rèn)领(lǐng)哪(nǎ)个(gè)文(wén)具(jù)盒(hé)？',
      options: [
        { value: 'a', label: '🔵⭐ 蓝色带星星' },
        { value: 'b', label: '🔴⭐ 红色带星星' },
        { value: 'c', label: '🔵🌸 蓝色带小花' },
        { value: 'd', label: '🟡⭐ 黄色带星星' }
      ],
      answer: 'a',
      hint: '抓住两个条件：颜色是【蓝色】、图案是【带星星】！',
      summary: '阅读细节：失物招领双重特征匹配'
    },
    {
      id: 'cn_read_3',
      passageRuby: '小(xiǎo)猫(māo)去(qù)河(hé)边(biān)钓(diào)鱼(yú)。上(shàng)午(wǔ)钓(diào)到(dào) 3 条(tiáo)鱼(yú)，下(xià)午(wǔ)钓(diào)到(dào) 2 条(tiáo)鱼(yú)，[[回(huí)家(jiā)路(lù)上(shàng)送(sòng)给(gěi)猫(māo)奶(nǎi)奶(nai) 1 条(tiáo)]]。',
      promptRuby: '小(xiǎo)猫(māo)[[带(dài)回(huí)家(jiā)]]几(jǐ)条(tiáo)鱼(yú)？',
      options: [
        { value: '4', label: '4 条鱼' },
        { value: '5', label: '5 条鱼' },
        { value: '3', label: '3 条鱼' },
        { value: '2', label: '2 条鱼' }
      ],
      answer: '4',
      hint: '别漏看最后一句话！一共钓了 3 + 2 = 5 条，但送给猫奶奶 1 条，所以带回家 5 - 1 = 4 条！',
      summary: '阅读细节：莫漏看文末“送给别人1条”'
    },
    {
      id: 'cn_read_4',
      passageRuby: '动(dòng)物(wù)园(yuán)通(tōng)知(zhī)：熊(xióng)猫(māo)馆(guǎn)星(xīng)期(qī)一(yī)休(xiū)息(xi)，[[星(xīng)期(qī)二(èr)到(dào)星(xīng)期(qī)日(rì)]]都(dōu)开(kāi)门(mén)。',
      promptRuby: '乐(lè)乐(lè)哪(nǎ)一(yī)天(tiān)去(qù)会(huì)[[看(kàn)不(bù)到(dào)]]大(dà)熊(xióng)猫(māo)？',
      options: [
        { value: 'mon', label: '星期一' },
        { value: 'tue', label: '星期二' },
        { value: 'sat', label: '星期六' },
        { value: 'sun', label: '星期日' }
      ],
      answer: 'mon',
      hint: '题目问的是哪天【看不到】！短文写着“熊猫馆星期一休息”，所以星期一看不到。',
      summary: '阅读细节：看清问句中的“看不到”'
    },
    {
      id: 'cn_read_5',
      passageRuby: '妈(mā)妈(ma)给(gěi)小(xiǎo)明(míng)留(liú)了(le)纸(zhǐ)条(tiáo)：桌(zhuō)上(shàng)有(yǒu)牛(niú)奶(nǎi)和(hé)橙(chéng)汁(zhī)。[[请(qǐng)先(xiān)喝(hē)牛(niú)奶(nǎi)]]，等(děng)写(xiě)完(wán)作(zuò)业(yè)再(zài)吃(chī)饼(bǐng)干(gān)。',
      promptRuby: '小(xiǎo)明(míng)应(yīng)该(gāi)[[最(zuì)先(xiān)]]做(zuò)什(shén)么(me)？',
      options: [
        { value: 'milk', label: '🥛 先喝牛奶' },
        { value: 'juice', label: '🍊 先喝橙汁' },
        { value: 'cookie', label: '🍪 先吃饼干' },
        { value: 'play', label: '⚽ 先踢足球' }
      ],
      answer: 'milk',
      hint: '纸条里清清楚楚写着“请先喝牛奶”，饼干要等写完作业再吃哦！',
      summary: '阅读顺序：分清“先做什么、再做什么”'
    },
    {
      id: 'cn_read_6',
      passageRuby: '森(sēn)林(lín)甜(tián)品(pǐn)单(dān)：小(xiǎo)猴(hóu)点(diǎn)了(le)草(cǎo)莓(méi)蛋(dàn)糕(gāo)，小(xiǎo)鹿(lù)点(diǎn)了(le)芒(máng)果(guǒ)布(bù)丁(dīng)，小(xiǎo)狐(hú)狸(li)点(diǎn)了(le)[[巧(qiǎo)克(kè)力(lì)面(miàn)包(bāo)]]。',
      promptRuby: '谁(shuí)点(diǎn)了(le)巧(qiǎo)克(kè)力(lì)面(miàn)包(bāo)？',
      options: [
        { value: 'fox', label: '🦊 小狐狸' },
        { value: 'monkey', label: '🐵 小猴' },
        { value: 'deer', label: '🦌 小鹿' },
        { value: 'bear', label: '🐻 小熊' }
      ],
      answer: 'fox',
      hint: '对应人名和食物不要串行：小猴→草莓蛋糕，小鹿→芒果布丁，小狐狸→巧克力面包！',
      summary: '阅读对应：人物与物品精准配对不串行'
    },
    {
      id: 'cn_read_7',
      passageRuby: '下(xià)雨(yǔ)啦(la)！小(xiǎo)鸭(yā)穿(chuān)着(zhe)黄(huáng)雨(yǔ)衣(yī)，[[小(xiǎo)鸡(jī)打(dǎ)着(zhe)红(hóng)雨(yǔ)伞(sǎn)]]，小(xiǎo)青(qīng)蛙(wā)顶(dǐng)着(zhe)绿(lǜ)荷(hé)叶(yè)。',
      promptRuby: '请(qǐng)问(wèn)：谁(shuí)[[没(méi)有(yǒu)]]穿(chuān)雨(yǔ)衣(yī)，也(yě)没(méi)有(yǒu)打(dǎ)雨(yǔ)伞(sǎn)？',
      options: [
        { value: 'frog', label: '🐸 小青蛙' },
        { value: 'duck', label: '🦆 小鸭' },
        { value: 'chick', label: '🐥 小鸡' },
        { value: 'all', label: '都打伞了' }
      ],
      answer: 'frog',
      hint: '小鸭穿雨衣，小鸡打雨伞，只有小青蛙顶着绿荷叶，既没穿雨衣也没打伞！',
      summary: '阅读排除：用排除法找“没有……也没有……”'
    },
    {
      id: 'cn_read_8',
      passageRuby: '小(xiǎo)图(tú)书(shū)馆(guǎn)规(guī)则(zé)：每(měi)次(cì)最(zuì)多(duō)借(jiè) 3 本(běn)书(shū)，[[不(bù)能(néng)在(zài)书(shū)上(shàng)乱(luàn)画(huà)]]，看(kàn)完(wán)要(yào)放(fàng)回(huí)原(yuán)处(chù)。',
      promptRuby: '下(xià)面(miàn)哪(nǎ)个(gè)做(zuò)法(fǎ)是(shì)[[对(duì)的(de)]]？',
      options: [
        { value: 'ok', label: '借 2 本书，爱护书本放回原处' },
        { value: 'too_many', label: '一次借 5 本故事书回家' },
        { value: 'draw', label: '在书页上画一朵小红花' },
        { value: 'mess', label: '看完随便丢在地上' }
      ],
      answer: 'ok',
      hint: '最多借 3 本（借 2 本可以，借 5 本超啦！），不能乱画，要放回原处！',
      summary: '阅读规则：判断符合所有条件的选项'
    },
    {
      id: 'cn_read_9',
      passageRuby: '阳(yáng)台(tái)上(shàng)有(yǒu)三(sān)盆(pén)花(huā)：左(zuǒ)边(biān)是(shì)向(xiàng)日(rì)葵(kuí)，[[中(zhōng)间(jiān)是(shì)郁(yù)金(jīn)香(xiāng)]]，右(yòu)边(biān)是(shì)小(xiǎo)雏(chú)菊(jú)。',
      promptRuby: '请(qǐng)问(wèn)：[[中(zhōng)间(jiān)]]那(nà)盆(pén)是(shì)什(shén)么(me)花(huā)？',
      options: [
        { value: 'tulip', label: '🌷 郁金香' },
        { value: 'sun', label: '🌻 向日葵' },
        { value: 'daisy', label: '🌼 小雏菊' },
        { value: 'rose', label: '🌹 红玫瑰' }
      ],
      answer: 'tulip',
      hint: '左边向日葵，中间郁金香，右边小雏菊，别看错位置哦！',
      summary: '阅读方位：准确分辨左、中、右'
    },
    {
      id: 'cn_read_10',
      passageRuby: '小(xiǎo)狗(gǒu)过(guò)生(shēng)日(rì)！小(xiǎo)猫(māo)送(sòng)了(le)皮(pí)球(qiú)，小(xiǎo)兔(tù)送(sòng)了(le)胡(hú)萝(luó)卜(bo)，[[小(xiǎo)熊(xióng)送(sòng)了(le)一(yī)顶(dǐng)帽(mào)子(zi)]]。',
      promptRuby: '谁(shuí)送(sòng)的(de)礼(lǐ)物(wù)是(shì)可(kě)以(yǐ)[[戴(dài)在(zài)头(tóu)上(shàng)]]的(de)？',
      options: [
        { value: 'bear', label: '🐻 小熊（帽子）' },
        { value: 'cat', label: '🐱 小猫（皮球）' },
        { value: 'rabbit', label: '🐰 小兔（胡萝卜）' },
        { value: 'dog', label: '🐶 小狗自己' }
      ],
      answer: 'bear',
      hint: '能戴在头上的是帽子，短文里写“小熊送了一顶帽子”！',
      summary: '阅读推理：结合生活常识对应人物'
    },
    {
      id: 'cn_read_11',
      passageRuby: '快(kuài)递(dì)单(dān)：收(shōu)件(jiàn)人(rén)是(shì)[[大(dà)象(xiàng)伯(bó)伯(bo)]]，寄(jì)件(jiàn)人(rén)是(shì)长(cháng)颈(jǐng)鹿(lù)，里(lǐ)面(miàn)装(zhuāng)着(zhe)两(liǎng)个(gè)西(xī)瓜(guā)。',
      promptRuby: '快(kuài)递(dì)员(yuán)应(yīng)该(gāi)把(bǎ)西(xī)瓜(guā)送(sòng)给(gěi)[[谁(shuí)]]？',
      options: [
        { value: 'elephant', label: '🐘 大象伯伯' },
        { value: 'giraffe', label: '🦒 长颈鹿' },
        { value: 'postman', label: '📮 快递员' },
        { value: 'rabbit', label: '🐰 小白兔' }
      ],
      answer: 'elephant',
      hint: '分清“收件人”和“寄件人”！收件人是大象伯伯，所以要送给大象伯伯！',
      summary: '阅读关键词：区分“收件人”与“寄件人”'
    },
    {
      id: 'cn_read_12',
      passageRuby: '春(chūn)游(yóu)清(qīng)单(dān)：要(yào)带(dài)水(shuǐ)壶(hú)、遮(zhē)阳(yáng)帽(mào)和(hé)纸(zhǐ)巾(jīn)，[[不(bù)要(yào)带(dài)玩(wán)具(jù)车(chē)]]。',
      promptRuby: '下(xià)面(miàn)哪(nǎ)样(yàng)东(dōng)西(xi)[[不(bù)应(yīng)该(gāi)]]装(zhuāng)进(jìn)书(shū)包(bāo)？',
      options: [
        { value: 'car', label: '🚗 玩具车' },
        { value: 'bottle', label: '🥤 水壶' },
        { value: 'hat', label: '🧢 遮阳帽' },
        { value: 'tissue', label: '🧻 纸巾' }
      ],
      answer: 'car',
      hint: '看到“不要带玩具车”了吗？书包里不应该装玩具车哦！',
      summary: '阅读否定词：抓住“不要带”'
    }
  ];

  // 2. Instruction Following Hunt (12 interactive visual row challenges)
  const INSTRUCTION_BANK = [
    {
      id: 'cn_ins_1',
      promptRuby: '请(qǐng)点(diǎn)击(jī)[[从(cóng)右(yòu)边(biān)数(shǔ)第(dì) 2 个(gè)]]图(tú)案(àn)！',
      items: [
        { id: '0', emoji: '🍎', label: '苹果' },
        { id: '1', emoji: '🍌', label: '香蕉' },
        { id: '2', emoji: '🍇', label: '葡萄' },
        { id: '3', emoji: '🍉', label: '西瓜' },
        { id: '4', emoji: '🍓', label: '草莓' }
      ],
      answer: '3',
      hint: '注意是【从右边数】！右边第 1 个是草莓，第 2 个是西瓜（不是香蕉哦）！',
      summary: '指令审题：区分从左数还是从右数'
    },
    {
      id: 'cn_ins_2',
      promptRuby: '请(qǐng)点(diǎn)击(jī)[[不(bù)是(shì)水(shuǐ)果(guǒ)]]的(de)那(nà)一(yī)个(gè)！',
      items: [
        { id: '0', emoji: '🍊', label: '橘子' },
        { id: '1', emoji: '🥕', label: '胡萝卜' },
        { id: '2', emoji: '🍑', label: '桃子' },
        { id: '3', emoji: '🍐', label: '雪梨' }
      ],
      answer: '1',
      hint: '看清“不是”两个字！橘子、桃子、雪梨都是水果，胡萝卜是蔬菜！',
      summary: '指令审题：看清否定词“不是”'
    },
    {
      id: 'cn_ins_3',
      promptRuby: '请(qǐng)点(diǎn)击(jī)从(cóng)左(zuǒ)数(shǔ)第(dì) 3 个(gè)的(de)[[左(zuǒ)边(biān)那(nà)一(yī)个(gè)]]！',
      items: [
        { id: '0', emoji: '🐶', label: '小狗' },
        { id: '1', emoji: '🐱', label: '小猫' },
        { id: '2', emoji: '🐰', label: '小兔' },
        { id: '3', emoji: '🐻', label: '小熊' },
        { id: '4', emoji: '🐼', label: '熊猫' }
      ],
      answer: '1',
      hint: '先找从左数第 3 个是小兔，再看小兔的【左边】那个，是小猫！读全句子就不会上当！',
      summary: '指令审题：两步方位（第3个的左边）'
    },
    {
      id: 'cn_ins_4',
      promptRuby: '请(qǐng)点(diǎn)击(jī)[[会(huì)飞(fēi)]]并(bìng)且(qiě)[[不(bù)是(shì)动(dòng)物(wù)]]的(de)那(nà)一(yī)个(gè)！',
      items: [
        { id: '0', emoji: '🐦', label: '小鸟' },
        { id: '1', emoji: '✈️', label: '飞机' },
        { id: '2', emoji: '🚗', label: '汽车' },
        { id: '3', emoji: '🐝', label: '蜜蜂' }
      ],
      answer: '1',
      hint: '小鸟和蜜蜂虽然会飞，但它们是动物；既会飞又不是动物的是【飞机】！',
      summary: '指令审题：同时满足两个条件'
    },
    {
      id: 'cn_ins_5',
      promptRuby: '请(qǐng)点(diǎn)击(jī)[[最(zuì)后(hòu)一(yī)个(gè)]]的(de)[[前(qián)面(miàn)那(nà)个(gè)]]！',
      items: [
        { id: '0', emoji: '⭐', label: '星星' },
        { id: '1', emoji: '🌙', label: '月亮' },
        { id: '2', emoji: '☀️', label: '太阳' },
        { id: '3', emoji: '☁️', label: '白云' }
      ],
      answer: '2',
      hint: '最后一个是白云，白云前面紧挨着的那一个是【太阳】！',
      summary: '指令审题：最后一个的前面那个'
    },
    {
      id: 'cn_ins_6',
      promptRuby: '请(qǐng)点(diǎn)击(jī)[[绿(lǜ)色(sè)]]的(de)[[小(xiǎo)动(dòng)物(wù)]]（不(bù)要(yào)点(diǎn)植(zhí)物(wù)哦(o)）！',
      items: [
        { id: '0', emoji: '🌳', label: '大树' },
        { id: '1', emoji: '🐸', label: '青蛙' },
        { id: '2', emoji: '🍀', label: '四叶草' },
        { id: '3', emoji: '🦊', label: '狐狸' }
      ],
      answer: '1',
      hint: '大树和四叶草是绿色植物，狐狸是橙色动物，只有【青蛙】是绿色的小动物！',
      summary: '指令审题：颜色+类别双重筛选'
    },
    {
      id: 'cn_ins_7',
      promptRuby: '请(qǐng)点(diǎn)击(jī)[[在(zài)水(shuǐ)里(lǐ)游(yóu)]]的(de)交(jiāo)通(tōng)工(gōng)具(jù)（不(bù)是(shì)小(xiǎo)鱼(yú)哦(o)）！',
      items: [
        { id: '0', emoji: '🐠', label: '小鱼' },
        { id: '1', emoji: '🚂', label: '火车' },
        { id: '2', emoji: '⛵', label: '帆船' },
        { id: '3', emoji: '🚲', label: '自行车' }
      ],
      answer: '2',
      hint: '要找“交通工具”而且“在水里游”，所以是【帆船】！',
      summary: '指令审题：看清“交通工具”与排除项'
    },
    {
      id: 'cn_ins_8',
      promptRuby: '请(qǐng)点(diǎn)击(jī)[[从(cóng)左(zuǒ)数(shǔ)第(dì) 1 个(gè)]]和(hé)第(dì) 3 个(gè)[[中(zhōng)间(jiān)]]的(de)那(nà)个(gè)！',
      items: [
        { id: '0', emoji: '✏️', label: '铅笔' },
        { id: '1', emoji: '📏', label: '尺子' },
        { id: '2', emoji: '🎒', label: '书包' },
        { id: '3', emoji: '📚', label: '课本' }
      ],
      answer: '1',
      hint: '第 1 个是铅笔，第 3 个是书包，夹在它们中间的是第 2 个【尺子】！',
      summary: '指令审题：找出两者中间的物品'
    },
    {
      id: 'cn_ins_9',
      promptRuby: '请(qǐng)点(diǎn)击(jī)[[不(bù)能(néng)吃(chī)]]的(de)那(nà)一(yī)样(yàng)！',
      items: [
        { id: '0', emoji: '🍔', label: '汉堡' },
        { id: '1', emoji: '🧁', label: '蛋糕' },
        { id: '2', emoji: '🧦', label: '袜子' },
        { id: '3', emoji: '🥟', label: '饺子' }
      ],
      answer: '2',
      hint: '汉堡、蛋糕、饺子都能吃，只有【袜子】不能吃！',
      summary: '指令审题：找“不能吃”的物品'
    },
    {
      id: 'cn_ins_10',
      promptRuby: '请(qǐng)点(diǎn)击(jī)[[正(zhèng)中(zhōng)间(jiān)]]的(de)那(nà)一(yī)个(gè)小(xiǎo)图(tú)案(àn)！',
      items: [
        { id: '0', emoji: '🎈', label: '气球' },
        { id: '1', emoji: '🎁', label: '礼物' },
        { id: '2', emoji: '👑', label: '皇冠' },
        { id: '3', emoji: '🎀', label: '蝴蝶结' },
        { id: '4', emoji: '🔔', label: '铃铛' }
      ],
      answer: '2',
      hint: '一共有 5 个图案，左边 2 个、右边 2 个，正中间是第 3 个【皇冠】！',
      summary: '指令审题：5个中找正中间第3个'
    }
  ];

  // 3. Lookalike Chinese Characters (18 classic Grade-1/2 twin-character traps!)
  const LOOKALIKE_BANK = [
    {
      id: 'cn_char_1',
      promptRuby: '今(jīn)天(tiān)天(tiān)气(qì)真(zhēn)好(hǎo)，[[（ ？）]]阳(yáng)公(gōng)公(gōng)出(chū)来(lái)啦(la)！',
      options: ['太', '大', '天', '犬'],
      answer: '太',
      hint: '口诀：“大”字下面加一点，就是太阳的【太】！别少看那一点哦！',
      summary: '形近字：太阳（太 vs 大/天）'
    },
    {
      id: 'cn_char_2',
      promptRuby: '我(wǒ)用(yòng)明(míng)亮(liàng)的(de)眼(yǎn)[[（ ？）]]仔(zǐ)细(xì)看(kàn)书(shū)。',
      options: ['睛', '晴', '清', '情'],
      answer: '睛',
      hint: '口诀：有目(目)是眼【睛】，有日(日)是【晴】天，有三点水是【清】水！',
      summary: '形近字：眼睛（睛 vs 晴/清/情）'
    },
    {
      id: 'cn_char_3',
      promptRuby: '小(xiǎo)狗(gǒu)跑(pǎo)得(de)口(kǒu)[[（ ？）]]了(le)，想(xiǎng)找(zhǎo)水(shuǐ)喝(hē)。',
      options: ['渴', '喝', '唱', '河'],
      answer: '渴',
      hint: '口诀：口【渴】需要三点水(氵)，【喝】水要用张开的口(口)！',
      summary: '形近字：口渴 vs 喝水'
    },
    {
      id: 'cn_char_4',
      promptRuby: '请(qǐng)从(cóng)大(dà)门(mén)的(de)[[（ ？）]]口(kǒu)排(pái)队(duì)进(jìn)去(qù)。',
      options: ['入', '人', '八', '大'],
      answer: '入',
      hint: '细心看撇和捺谁在上面：【人】是撇高捺低，【入】是捺高撇低（入口）！',
      summary: '形近字：入口（入 vs 人/八）'
    },
    {
      id: 'cn_char_5',
      promptRuby: '中(zhōng)[[（ ？）]]吃(chī)完(wán)饭(fàn)，我(wǒ)们(men)要(yào)睡(shuì)午(wǔ)觉(jiào)。',
      options: ['午', '牛', '千', '干'],
      answer: '午',
      hint: '口诀：【牛】有牛角竖出头，中【午】的竖不出头！',
      summary: '形近字：中午（午 vs 牛）'
    },
    {
      id: 'cn_char_6',
      promptRuby: '我(wǒ)用(yòng)[[（ ？）]]手(shǒu)握(wò)着(zhe)铅(qiān)笔(bǐ)写(xiě)字(zì)。',
      options: ['右', '左', '石', '古'],
      answer: '右',
      hint: '口诀：【左】下是个“工”，【右】下是个“口”（吃饭写字常用右手）！',
      summary: '形近字：右手（右 vs 左/石）'
    },
    {
      id: 'cn_char_7',
      promptRuby: '我(wǒ)的(de)作(zuò)业(yè)[[（ ？）]]经(jīng)全(quán)部(bù)检(jiǎn)查(chá)完(wán)啦(la)！',
      options: ['已', '己', '巴', '也'],
      answer: '已',
      hint: '口诀：张口是自【己】，半口是【已】经，封口是巳！仔细看竖弯钩哦！',
      summary: '形近字：已经（已 vs 己）'
    },
    {
      id: 'cn_char_8',
      promptRuby: '天(tiān)上(shàng)飞(fēi)来(lái)一(yī)只(zhī)黑(hēi)色(sè)的(de)[[（ ？）]]鸦(yā)。',
      options: ['乌', '鸟', '马', '岛'],
      answer: '乌',
      hint: '口诀：小【鸟】里面有一点（眼睛），【乌】鸦黑得看不见眼睛，所以少一点！',
      summary: '形近字：乌鸦（乌 vs 鸟）'
    },
    {
      id: 'cn_char_9',
      promptRuby: '妈(mā)妈(ma)给(gěi)我(wǒ)买(mǎi)了(le)一(yī)个(gè)新(xīn)练(liàn)习(xí)[[（ ？）]]。',
      options: ['本', '木', '禾', '米'],
      answer: '本',
      hint: '口诀：【木】字下面加一横，变成书【本】的【本】；上面加一撇是【禾】苗！',
      summary: '形近字：练习本（本 vs 木/禾）'
    },
    {
      id: 'cn_char_10',
      promptRuby: '小(xiǎo)明(míng)把(bǎ)这(zhè)道(dào)题(tí)的(de)题(tí)[[（ ？）]]读(dú)了(le)两(liǎng)遍(biàn)。',
      options: ['目', '日', '白', '自'],
      answer: '目',
      hint: '细心数里面的横：【日】里面只有 1 横，题【目】的【目】里面有 2 横！',
      summary: '形近字：题目（目 vs 日/白）'
    },
    {
      id: 'cn_char_11',
      promptRuby: '有(yǒu)不(bù)懂(dǒng)的(de)地(dì)方(fāng)，要(yào)大(dà)胆(dǎn)提(tí)[[（ ？）]]。',
      options: ['问', '门', '闪', '间'],
      answer: '问',
      hint: '口诀：【门】里一张口，就是提【问】的【问】！',
      summary: '形近字：提问（问 vs 门/间）'
    },
    {
      id: 'cn_char_12',
      promptRuby: '秋(qiū)天(tiān)到(dào)了(le)，地(dì)里(lǐ)的(de)[[（ ？）]]米(mǐ)熟(shú)啦(la)！',
      options: ['玉', '王', '主', '土'],
      answer: '玉',
      hint: '口诀：【王】字里面藏一点，变成【玉】米的【玉】！',
      summary: '形近字：玉米（玉 vs 王/主）'
    },
    {
      id: 'cn_char_13',
      promptRuby: '小(xiǎo)蚂(mǎ)蚁(yǐ)虽(suī)然(rán)小(xiǎo)，可(kě)[[（ ？）]]气(qì)很(hěn)大(dà)！',
      options: ['力', '刀', '九', '几'],
      answer: '力',
      hint: '口诀：【刀】字撇不出头，【力】气大的【力】一撇冲出头！',
      summary: '形近字：力气（力 vs 刀）'
    },
    {
      id: 'cn_char_14',
      promptRuby: '蓝(lán)天(tiān)上(shàng)飘(piāo)着(zhe)一(yī)朵(duǒ)白(bái)[[（ ？）]]。',
      options: ['云', '去', '会', '公'],
      answer: '云',
      hint: '细心看上面：【去】上面是“土”，白【云】上面是“二”！',
      summary: '形近字：白云（云 vs 去）'
    },
    {
      id: 'cn_char_15',
      promptRuby: '阳(yáng)光(guāng)照(zhào)耀(yào)着(zhe)大(dà)地(dì)，今(jīn)天(tiān)是(shì)个(gè)[[（ ？）]]天(tiān)！',
      options: ['晴', '睛', '清', '请'],
      answer: '晴',
      hint: '口诀：太阳(日)出来是【晴】天，千万别写成眼睛的“睛”哦！',
      summary: '形近字：晴天（晴 vs 睛）'
    },
    {
      id: 'cn_char_16',
      promptRuby: '公(gōng)园(yuán)里(lǐ)的(de)草(cǎo)地(dì)上(shàng)有(yǒu)一(yī)块(kuài)大(dà)[[（ ？）]]头(tou)。',
      options: ['石', '右', '左', '后'],
      answer: '石',
      hint: '口诀：【石】头的撇不出横头，【右】边的撇冲出横头！',
      summary: '形近字：石头（石 vs 右）'
    }
  ];

  // 4. Sentence Order Builder (12 vivid Grade-1 sentences)
  const SENTENCE_BANK = [
    {
      id: 'cn_sent_1',
      parts: ['小(xiǎo)鸟(niǎo)', '在(zài)树(shù)枝(zhī)上(shàng)', '快(kuài)乐(lè)地(de)', '唱(chàng)歌(gē)。'],
      plain: '小鸟在树枝上快乐地唱歌。',
      hint: '先说【谁】（小鸟），再说【在哪里】（在树枝上），最后说【怎么样做什么】（快乐地唱歌）！'
    },
    {
      id: 'cn_sent_2',
      parts: ['清(qīng)晨(chén)，', '太(tài)阳(yáng)', '从(cóng)东(dōng)边(biān)', '慢(màn)慢(màn)升(shēng)起(qǐ)来(lái)。'],
      plain: '清晨，太阳从东边慢慢升起来。',
      hint: '先说时间【清晨，】，再说【太阳】【从东边】【慢慢升起来。】'
    },
    {
      id: 'cn_sent_3',
      parts: ['我(wǒ)', '和(hé)妈(mā)妈(ma)', '一(yī)起(qǐ)去(qù)', '图(tú)书(shū)馆(guǎn)看(kàn)书(shū)。'],
      plain: '我和妈妈一起去图书馆看书。',
      hint: '先说【我】【和妈妈】，再说【一起去】【图书馆看书。】'
    },
    {
      id: 'cn_sent_4',
      parts: ['小(xiǎo)鱼(yú)', '在(zài)清(qīng)清(qīng)的(de)', '小(xiǎo)河(hé)里(lǐ)', '游(yóu)来(lái)游(yóu)去(qù)。'],
      plain: '小鱼在清清的小河里游来游去。',
      hint: '谁（小鱼）+ 在什么样的（在清清的）+ 地方（小河里）+ 干什么（游来游去）！'
    },
    {
      id: 'cn_sent_5',
      parts: ['写(xiě)完(wán)作(zuò)业(yè)，', '我(wǒ)要(yào)', '认(rèn)真(zhēn)检(jiǎn)查(chá)', '每(měi)一(yī)道(dào)题(tí)。'],
      plain: '写完作业，我要认真检查每一道题。',
      hint: '顺着读一遍：写完作业，我要认真检查每一道题。'
    },
    {
      id: 'cn_sent_6',
      parts: ['可(kě)爱(ài)的(de)小(xiǎo)兔(tù)', '在(zài)草(cǎo)地(dì)上', '开(kāi)心(xīn)地(de)', '拔(bá)胡(hú)萝(luó)卜(bo)。'],
      plain: '可爱的小兔在草地上开心地拔胡萝卜。',
      hint: '谁（可爱的小兔）+ 在哪里（在草地上）+ 怎么样（开心地）+ 做什么（拔胡萝卜）！'
    },
    {
      id: 'cn_sent_7',
      parts: ['下(xià)雨(yǔ)了(le)，', '小(xiǎo)青(qīng)蛙(wā)', '打(dǎ)起(qǐ)了(le)', '绿(lǜ)绿(lǜ)的(de)荷(hé)叶(yè)伞(sǎn)。'],
      plain: '下雨了，小青蛙打起了绿绿的荷叶伞。',
      hint: '先说天气【下雨了，】，再说【小青蛙】【打起了】【绿绿的荷叶伞。】'
    },
    {
      id: 'cn_sent_8',
      parts: ['豆(dòu)豆(dòu)探(tàn)长(zhǎng)', '拿(ná)着(zhe)放(fàng)大(dà)镜(jìng)', '抓(zhuā)住(zhù)了(le)', '调(tiáo)皮(pí)的(de)马(mǎ)虎(hu)怪(guài)。'],
      plain: '豆豆探长拿着放大镜抓住了调皮的马虎怪。',
      hint: '豆豆探长 → 拿着放大镜 → 抓住了 → 调皮的马虎怪！'
    },
    {
      id: 'cn_sent_9',
      parts: ['夜(yè)晚(wǎn)，', '弯(wān)弯(wān)的(de)月(yuè)亮(liàng)', '挂(guà)在(zài)', '蓝(lán)蓝(lán)的(de)天(tiān)空(kōng)中(zhōng)。'],
      plain: '夜晚，弯弯的月亮挂在蓝蓝的天空中。',
      hint: '时间（夜晚，）+ 什么（弯弯的月亮）+ 挂在 + 哪里（蓝蓝的天空中。）'
    },
    {
      id: 'cn_sent_10',
      parts: ['课(kè)间(jiān)时(shí)，', '同(tóng)学(xué)们(men)', '在(zài)操(cāo)场(chǎng)上(shàng)', '快(kuài)乐(lè)地(de)跳(tiào)绳(shéng)。'],
      plain: '课间时，同学们在操场上快乐地跳绳。',
      hint: '时间（课间时，）+ 谁（同学们）+ 在哪里（在操场上）+ 做什么（快乐地跳绳。）'
    }
  ];

  function toReadingQuestion(item) {
    return {
      id: item.id,
      subject: 'chinese',
      mode: 'reading_micro',
      badge: '语文 · 微阅读小侦探',
      carelessType: 'cn_reading',
      kind: 'choice',
      singleCol: true,
      passageRuby: item.passageRuby,
      promptRuby: item.promptRuby,
      options: shuffle(item.options).map(function (o) {
        return { value: o.value, label: o.label, textOpt: true };
      }),
      answer: item.answer,
      hint: item.hint,
      summary: item.summary
    };
  }

  function toInstructionQuestion(item) {
    return {
      id: item.id,
      subject: 'chinese',
      mode: 'instruction_hunt',
      badge: '语文 · 指令执行官',
      carelessType: 'cn_reading',
      kind: 'scene_pick',
      promptRuby: item.promptRuby,
      items: item.items,
      answer: item.answer,
      hint: item.hint,
      summary: item.summary
    };
  }

  function toLookalikeQuestion(item) {
    return {
      id: item.id,
      subject: 'chinese',
      mode: 'lookalike_chars',
      badge: '语文 · 火眼辨形近字',
      carelessType: 'cn_lookalike',
      kind: 'choice',
      promptRuby: item.promptRuby,
      options: shuffle(item.options).map(function (ch) {
        return { value: ch, label: ch };
      }),
      answer: item.answer,
      hint: item.hint,
      summary: item.summary
    };
  }

  function toSentenceQuestion(item) {
    const indexed = item.parts.map(function (p, i) { return { id: String(i), ruby: p }; });
    let mixed = shuffle(indexed);
    // Avoid accidentally starting already in exact order
    if (mixed.every(function (m, idx) { return m.id === String(idx); })) {
      const tmp = mixed[0];
      mixed[0] = mixed[1];
      mixed[1] = tmp;
    }
    return {
      id: item.id,
      subject: 'chinese',
      mode: 'sentence_fix',
      badge: '语文 · 句子大修复',
      carelessType: 'cn_reading',
      kind: 'sentence_builder',
      promptRuby: '按(àn)正(zhèng)确(què)顺(shùn)序(xù)点(diǎn)击(jī)词(cí)卡(kǎ)，拼(pīn)成(chéng)通(tōng)顺(shùn)的(de)句(jù)子(zi)！',
      pool: mixed,
      answerOrder: item.parts.map(function (_, i) { return String(i); }),
      plainAnswer: item.plain,
      hint: item.hint,
      summary: '组句：' + item.plain
    };
  }

  function generateSession(modeId, count) {
    const n = count || 5;
    if (modeId === 'reading_micro') {
      return shuffle(READING_BANK).slice(0, n).map(toReadingQuestion);
    }
    if (modeId === 'instruction_hunt') {
      return shuffle(INSTRUCTION_BANK).slice(0, n).map(toInstructionQuestion);
    }
    if (modeId === 'lookalike_chars') {
      return shuffle(LOOKALIKE_BANK).slice(0, n).map(toLookalikeQuestion);
    }
    if (modeId === 'sentence_fix') {
      return shuffle(SENTENCE_BANK).slice(0, n).map(toSentenceQuestion);
    }
    // Mixed Chinese session
    return [
      toReadingQuestion(shuffle(READING_BANK)[0]),
      toInstructionQuestion(shuffle(INSTRUCTION_BANK)[0]),
      toLookalikeQuestion(shuffle(LOOKALIKE_BANK)[0]),
      toSentenceQuestion(shuffle(SENTENCE_BANK)[0]),
      toReadingQuestion(shuffle(READING_BANK)[1])
    ].slice(0, n);
  }

  CD.ChineseData = {
    MODES: CHINESE_MODES,
    READING_BANK,
    INSTRUCTION_BANK,
    LOOKALIKE_BANK,
    SENTENCE_BANK,
    generateSession,
    toReadingQuestion,
    toInstructionQuestion,
    toLookalikeQuestion,
    toSentenceQuestion
  };
})(typeof window !== 'undefined' ? window : globalThis);
