type ItemCopy = { meaning: string; note: string }
type ClusterCopy = { title: string; mnemonic: string; items: Record<string, ItemCopy> }
type LocaleContent = Record<string, ClusterCopy>

// Learning copy is kept by cluster so the comparison notes can be translated
// without putting presentation text into the character and stroke datasets.
export const visualConfusablesContent: Record<'en' | 'zh', LocaleContent> = {
  en: {
    'tu-shi': { title: 'Earth and scholar', mnemonic: '土 stands firmly on a long bottom stroke; 士 has a longer top stroke.', items: {
      '土': { meaning: 'earth; soil', note: 'The bottom horizontal stroke is longer than the top one.' },
      '士': { meaning: 'scholar; soldier', note: 'The top horizontal stroke is longer than the bottom one.' },
    } },
    'wei-mo': { title: 'Not yet and tip', mnemonic: '未 means “not yet,” with a short top stroke; 末 is the tip of a tree, with a long top stroke.', items: {
      '未': { meaning: 'not yet', note: 'The top horizontal stroke is shorter than the one below.' },
      '末': { meaning: 'tip; end', note: 'The top horizontal stroke is longer than the one below.' },
    } },
    'ji-yi-si': { title: '己, 已, and 巳', mnemonic: '己 is open; 已 is partly open; 巳 is closed.', items: {
      '己': { meaning: 'oneself', note: 'The hooked curve ends low, leaving the inside open.' },
      '已': { meaning: 'already', note: 'The hooked curve rises partway, leaving a narrow opening.' },
      '巳': { meaning: 'the sixth Earthly Branch; snake', note: 'The hooked curve meets the top stroke and closes the inside.' },
    } },
    'ren-ru-ba': { title: 'Person, enter, and eight', mnemonic: '人 has a left-falling stroke meeting the right-falling stroke; 入 starts its right-falling stroke higher; 八 keeps the strokes apart.', items: {
      '人': { meaning: 'person', note: 'The left-falling stroke meets the body of the right-falling stroke.' },
      '入': { meaning: 'enter', note: 'The right-falling stroke starts higher than the left-falling stroke.' },
      '八': { meaning: 'eight', note: 'The two strokes remain separate and do not touch.' },
    } },
    'da-tai-quan': { title: '大, 太, and 犬', mnemonic: '大 spreads its arms; 太 adds a dot below; 犬 adds a dot at the upper right.', items: {
      '大': { meaning: 'big; large', note: 'There is no extra dot.' },
      '太': { meaning: 'very; excessive', note: 'An extra dot is added below.' },
      '犬': { meaning: 'dog', note: 'An extra dot is added at the upper right.' },
    } },
    'mai-mai': { title: 'Buy and sell', mnemonic: '买 means “buy”; 卖 adds 十 at the top and means “sell.”', items: {
      '买': { meaning: 'buy', note: 'It begins with a horizontal stroke that turns into a hook.' },
      '卖': { meaning: 'sell', note: 'The 十 component is added at the top.' },
    } },
    'wu-niao': { title: 'Crow and bird', mnemonic: '乌 is a black crow with no visible eye; 鸟 has a dot for its eye.', items: {
      '乌': { meaning: 'crow; black', note: 'There is no dot inside the upper part.' },
      '鸟': { meaning: 'bird', note: 'A dot appears in the middle of the head.' },
    } },
    'wu-niu': { title: 'Noon and ox', mnemonic: '午 is noon: its vertical stroke does not rise into a horn. 牛 has a horn above.', items: {
      '午': { meaning: 'noon; the seventh Earthly Branch', note: 'The vertical stroke stops at the upper horizontal stroke.' },
      '牛': { meaning: 'ox; cow', note: 'The vertical stroke extends above the upper horizontal stroke.' },
    } },
    'tian-fu': { title: 'Heaven and husband', mnemonic: '天 means “heaven”; 夫 is a person beneath heaven, with the left-falling stroke crossing above.', items: {
      '天': { meaning: 'sky; heaven', note: 'The left-falling stroke starts from the second horizontal stroke.' },
      '夫': { meaning: 'husband; man', note: 'The left-falling stroke crosses above the first horizontal stroke.' },
    } },
    'ri-yue-mu': { title: 'Sun, say, and eye', mnemonic: '日 is upright; 曰 is wide; 目 has two inner bars like an eye.', items: {
      '日': { meaning: 'sun; day', note: 'An upright frame with one horizontal stroke inside.' },
      '曰': { meaning: 'say; speak', note: 'A wide frame with one horizontal stroke inside.' },
      '目': { meaning: 'eye', note: 'An upright frame with two horizontal strokes inside.' },
    } },
    'bai-bai-zi': { title: 'White, hundred, and self', mnemonic: '白 means “white”; 百 adds a top bar; 自 looks like a nose with two inner spaces.', items: {
      '白': { meaning: 'white', note: 'It starts with a left-falling stroke and has no top bar.' },
      '百': { meaning: 'one hundred', note: 'A long horizontal stroke is added across the top.' },
      '自': { meaning: 'self; oneself', note: 'There are two horizontal strokes inside.' },
    } },
    'zhao-wo': { title: 'Search and I', mnemonic: '找 has the hand component 扌 on the left; 我 has a short left-falling stroke at the top.', items: {
      '找': { meaning: 'look for; search', note: '扌 is on the left; there is no short top stroke.' },
      '我': { meaning: 'I; me', note: 'A short left-falling stroke sits at the very top.' },
    } },
    'hou-hou': { title: 'Wait and marquis', mnemonic: '候 (“wait”) has a short extra vertical stroke in the middle after 亻.', items: {
      '候': { meaning: 'wait; weather', note: 'It has an extra short vertical stroke in the middle.' },
      '侯': { meaning: 'marquis; surname Hou', note: 'It does not have the short vertical stroke in the middle.' },
    } },
    'bo-ba': { title: '拨 and 拔', mnemonic: '拨 means to pluck or dial; 拔 means to pull or uproot.', items: {
      '拨': { meaning: 'pluck; dial', note: 'The right-hand component is 发.' },
      '拔': { meaning: 'pull out; uproot', note: 'The right-hand component is 友 with an added dot.' },
    } },
    'chong-sui': { title: '崇 and 祟', mnemonic: '崇 places 山 on top; 祟 places 出 on top.', items: {
      '崇': { meaning: 'esteem; lofty', note: 'The top component is 山.' },
      '祟': { meaning: 'haunt; bring misfortune', note: 'The top component is 出.' },
    } },
    'qing-family': { title: 'The 青 phonetic family', mnemonic: 'Each character contains 青; the left radical points to its meaning field.', items: {
      '清': { meaning: 'clear; clean', note: '氵 is the water radical, pointing to water-related meanings.' },
      '晴': { meaning: 'sunny; clear weather', note: '日 is the sun radical, pointing to sunlight and weather.' },
      '请': { meaning: 'invite; please; ask', note: '讠 is the speech radical, pointing to spoken words.' },
      '情': { meaning: 'feeling; emotion', note: '忄 is the heart radical, pointing to emotions.' },
      '睛': { meaning: 'pupil of the eye', note: '目 is the eye radical, pointing to vision.' },
    } },
    'bao-family': { title: 'The 包 phonetic family', mnemonic: 'Each character contains 包 on the right; the left radical gives a clue to meaning.', items: {
      '抱': { meaning: 'hug; hold', note: '扌 is the hand radical, suggesting an action with the hands.' },
      '饱': { meaning: 'full; satisfied', note: '饣 is the food radical, pointing to eating.' },
      '跑': { meaning: 'run', note: '⻊ is the foot radical, pointing to movement.' },
      '泡': { meaning: 'soak; bubble', note: '氵 is the water radical, pointing to water.' },
      '炮': { meaning: 'cannon; fire', note: '火 is the fire radical, pointing to fire.' },
    } },
    'ma-family': { title: 'The 马 phonetic family', mnemonic: 'Each character contains 马; the radical distinguishes mother, a question particle, scolding, and a number code.', items: {
      '妈': { meaning: 'mother; mom', note: '女 is the woman radical.' },
      '吗': { meaning: 'question particle', note: '口 is the mouth radical, used for speech.' },
      '骂': { meaning: 'scold; curse', note: 'The two 口 components suggest speaking harshly.' },
      '码': { meaning: 'number; code', note: '石 is the stone radical.' },
    } },
    'zhu-family': { title: 'The 主 phonetic family', mnemonic: 'These characters share 主 and are pronounced zhù; the left radical distinguishes their meanings.', items: {
      '住': { meaning: 'live; reside', note: '亻 is the person radical.' },
      '注': { meaning: 'pour; note; focus', note: '氵 is the water radical.' },
      '柱': { meaning: 'pillar; column', note: '木 is the tree and wood radical.' },
      '驻': { meaning: 'station; stop', note: '马 is the horse radical.' },
    } },
    'ba-family': { title: 'The 巴 phonetic family', mnemonic: 'Each character contains 巴; the other component points to hands, a father, speech, or the body.', items: {
      '把': { meaning: 'hold; grasp; measure word', note: '扌 is the hand radical.' },
      '爸': { meaning: 'father; dad', note: '父 at the top points to a father.' },
      '吧': { meaning: 'sentence-final particle', note: '口 is the mouth radical, pointing to speech.' },
      '肥': { meaning: 'fat; fertile', note: '月 is the flesh radical here, pointing to the body.' },
    } },
    'xiao-family': { title: 'The 肖 phonetic family', mnemonic: 'Each character contains 肖; the left radical points to water, feelings, grain, or speech.', items: {
      '消': { meaning: 'vanish; disappear', note: '氵 is the water radical.' },
      '悄': { meaning: 'quiet; silent', note: '忄 is the heart radical, pointing to a state of mind.' },
      '稍': { meaning: 'a little; slightly', note: '禾 is the grain radical.' },
      '哨': { meaning: 'whistle; sentry post', note: '口 is the mouth radical, pointing to a call or sound.' },
    } },
    'pei-bu': { title: '陪 and 部', mnemonic: '陪 has 阝 on the left; 部 has 邑/阝 on the right.', items: {
      '陪': { meaning: 'accompany; keep company', note: '阝 is on the left, with 咅 on the right.' },
      '部': { meaning: 'part; department', note: '邑/阝 is on the right, with 咅 on the left.' },
    } },
    'feng-family': { title: 'Two characters pronounced fēng', mnemonic: 'Both are pronounced fēng: 山 points to a mountain, while 虫 points to an insect.', items: {
      '峰': { meaning: 'mountain peak', note: '山 is on the left and points to a mountain.' },
      '蜂': { meaning: 'bee; wasp', note: '虫 is on the left and points to an insect.' },
    } },
    'xiu-ti': { title: 'Rest and body', mnemonic: '休 is a person leaning on a tree 木 to rest; 体 adds the bottom stroke that makes 本.', items: {
      '休': { meaning: 'rest; take a break', note: 'The right side is 木, without the bottom horizontal stroke.' },
      '体': { meaning: 'body', note: 'The right side is 本, with an extra short bottom horizontal stroke.' },
    } },
    'sa-jiu': { title: '洒 and 酒', mnemonic: '洒 has 氵 and 西; 酒 has 氵 and 酉, including a bottom horizontal stroke.', items: {
      '洒': { meaning: 'sprinkle; splash', note: 'The right side is 西, without the inner bottom horizontal stroke.' },
      '酒': { meaning: 'alcohol; wine', note: '酉 has an extra horizontal stroke at the bottom.' },
    } },
  },
  zh: {
    'tu-shi': { title: '土与士', mnemonic: '土像扎根的土地，底横较长；士的顶横较长。', items: {
      '土': { meaning: '土地；土壤', note: '下面的横画比上面的横画长。' },
      '士': { meaning: '读书人；士兵', note: '上面的横画比下面的横画长。' },
    } },
    'wei-mo': { title: '未与末', mnemonic: '未表示“还没有”，上横较短；末像树梢，上横较长。', items: {
      '未': { meaning: '未；还没有', note: '上横比下面的横画短。' },
      '末': { meaning: '末端；最后', note: '上横比下面的横画长。' },
    } },
    'ji-yi-si': { title: '己、已与巳', mnemonic: '己是开口，已半开口，巳则封闭。', items: {
      '己': { meaning: '自己', note: '弯钩收得较低，内部留有开口。' },
      '已': { meaning: '已经', note: '弯钩向上挑起一部分，内部半开。' },
      '巳': { meaning: '地支第六位；蛇', note: '弯钩接到上横，内部闭合。' },
    } },
    'ren-ru-ba': { title: '人、入与八', mnemonic: '人两笔相接；入的捺起笔更高；八的两笔分开。', items: {
      '人': { meaning: '人；人物', note: '撇与捺的主体相接。' },
      '入': { meaning: '进入', note: '捺的起笔位置高于撇。' },
      '八': { meaning: '八', note: '两笔分开，不相接。' },
    } },
    'da-tai-quan': { title: '大、太与犬', mnemonic: '大张开双臂；太在下面加点；犬在右上方加点。', items: {
      '大': { meaning: '大；巨大', note: '没有额外的点。' },
      '太': { meaning: '太；过分', note: '下面多一笔点。' },
      '犬': { meaning: '狗', note: '右上方多一笔点。' },
    } },
    'mai-mai': { title: '买与卖', mnemonic: '买是购买；卖在上面多了十，表示出售。', items: {
      '买': { meaning: '买；购买', note: '开头是横折钩。' },
      '卖': { meaning: '卖；出售', note: '顶部多了十这个部件。' },
    } },
    'wu-niao': { title: '乌与鸟', mnemonic: '乌像看不见眼睛的黑乌鸦；鸟有一点像眼睛。', items: {
      '乌': { meaning: '乌鸦；黑色', note: '上部里面没有点。' },
      '鸟': { meaning: '鸟', note: '头部中间有一点。' },
    } },
    'wu-niu': { title: '午与牛', mnemonic: '午的竖画不伸出上横，牛的竖画向上伸出，像牛角。', items: {
      '午': { meaning: '中午；地支第七位', note: '竖画止于上面的横画。' },
      '牛': { meaning: '牛；公牛', note: '竖画穿过上横并向上伸出。' },
    } },
    'tian-fu': { title: '天与夫', mnemonic: '天是天空；夫的撇穿过上横，像人举过头顶。', items: {
      '天': { meaning: '天空；天', note: '撇从第二横起笔。' },
      '夫': { meaning: '丈夫；男子', note: '撇穿过最上面的横画。' },
    } },
    'ri-yue-mu': { title: '日、曰与目', mnemonic: '日字形较窄，曰更扁；目像眼睛，里面有两横。', items: {
      '日': { meaning: '太阳；日子', note: '竖框里有一横。' },
      '曰': { meaning: '说；叫作', note: '字形较扁，里面有一横。' },
      '目': { meaning: '眼睛；目', note: '竖框里有两横。' },
    } },
    'bai-bai-zi': { title: '白、百与自', mnemonic: '白是白色；百顶部加一横；自像里面有两格的鼻子。', items: {
      '白': { meaning: '白色', note: '起笔是撇，顶部没有横画。' },
      '百': { meaning: '一百', note: '顶部多一笔长横。' },
      '自': { meaning: '自己；亲自', note: '内部有两横。' },
    } },
    'zhao-wo': { title: '找与我', mnemonic: '找左边是提手旁扌；我顶部有一笔短撇。', items: {
      '找': { meaning: '寻找；找', note: '左边是扌，顶部没有短撇。' },
      '我': { meaning: '我；自己', note: '最上方有一笔短撇。' },
    } },
    'hou-hou': { title: '候与侯', mnemonic: '候表示等待，在单人旁后面的中间多一竖。', items: {
      '候': { meaning: '等待；天气', note: '中间多一笔短竖。' },
      '侯': { meaning: '侯爵；姓氏', note: '中间没有那一笔短竖。' },
    } },
    'bo-ba': { title: '拨与拔', mnemonic: '拨可以表示拨动或拨打；拔表示向上拉出。', items: {
      '拨': { meaning: '拨动；拨打', note: '右边的部件是发。' },
      '拔': { meaning: '拔出；拉出', note: '右边是友，另外多一点。' },
    } },
    'chong-sui': { title: '崇与祟', mnemonic: '崇的上部是山；祟的上部是出。', items: {
      '崇': { meaning: '崇敬；高', note: '上部是山字头。' },
      '祟': { meaning: '作祟；灾祸', note: '上部是出字。' },
    } },
    'qing-family': { title: '青声旁字族', mnemonic: '这些字都有青；左边的部首提示不同的意义类别。', items: {
      '清': { meaning: '清澈；干净', note: '氵是水部，提示与水有关。' },
      '晴': { meaning: '晴朗；晴天', note: '日是日部，提示与太阳和天气有关。' },
      '请': { meaning: '邀请；请', note: '讠是言字旁，提示与说话有关。' },
      '情': { meaning: '感情；情绪', note: '忄是心字旁，提示与情感有关。' },
      '睛': { meaning: '眼珠；眼睛', note: '目是目字旁，提示与眼睛有关。' },
    } },
    'bao-family': { title: '包声旁字族', mnemonic: '这些字右边都有包；左边的部首提示意义。', items: {
      '抱': { meaning: '抱；搂住', note: '扌是提手旁，提示手部动作。' },
      '饱': { meaning: '饱；吃饱', note: '饣是食字旁，提示饮食。' },
      '跑': { meaning: '跑；奔跑', note: '⻊是足字旁，提示脚和移动。' },
      '泡': { meaning: '浸泡；泡沫', note: '氵是水部，提示与水有关。' },
      '炮': { meaning: '炮；火炮', note: '火是火部，提示与火有关。' },
    } },
    'ma-family': { title: '马声旁字族', mnemonic: '这些字都有马；其他部件区分母亲、疑问、责骂和号码。', items: {
      '妈': { meaning: '妈妈；母亲', note: '女是女字旁。' },
      '吗': { meaning: '疑问语气助词', note: '口是口字旁，提示说话。' },
      '骂': { meaning: '责骂；骂人', note: '上面两个口提示用言语责骂。' },
      '码': { meaning: '号码；码', note: '石是石字旁。' },
    } },
    'zhu-family': { title: '主声旁字族', mnemonic: '这些字都有主，读音相同；左边的部首区分意义。', items: {
      '住': { meaning: '居住；住', note: '亻是单人旁，提示人。' },
      '注': { meaning: '注入；注意', note: '氵是水部。' },
      '柱': { meaning: '柱子；支柱', note: '木是木字旁，提示树木或木材。' },
      '驻': { meaning: '驻扎；停留', note: '马是马字旁。' },
    } },
    'ba-family': { title: '巴声旁字族', mnemonic: '这些字都有巴；其他部件提示手、父亲、说话或身体。', items: {
      '把': { meaning: '拿；握；量词', note: '扌是提手旁。' },
      '爸': { meaning: '爸爸；父亲', note: '上面的父表示父亲。' },
      '吧': { meaning: '语气助词', note: '口是口字旁，提示说话。' },
      '肥': { meaning: '肥；胖', note: '这里的月是肉字旁，提示身体和肉。' },
    } },
    'xiao-family': { title: '肖声旁字族', mnemonic: '这些字都有肖；左边的部首提示水、情绪、谷物或说话。', items: {
      '消': { meaning: '消失；消除', note: '氵是水部。' },
      '悄': { meaning: '安静；悄悄', note: '忄是心字旁，提示心理状态。' },
      '稍': { meaning: '稍微；一点儿', note: '禾是禾木旁，提示谷物。' },
      '哨': { meaning: '口哨；哨所', note: '口是口字旁，提示声音或呼喊。' },
    } },
    'pei-bu': { title: '陪与部', mnemonic: '陪的阝在左边；部的邑/阝在右边。', items: {
      '陪': { meaning: '陪伴；陪同', note: '左边是阝，右边是咅。' },
      '部': { meaning: '部分；部门', note: '右边是邑/阝，左边是咅。' },
    } },
    'feng-family': { title: '同读 fēng 的字', mnemonic: '两字都读 fēng：山提示山峰，虫提示昆虫。', items: {
      '峰': { meaning: '山峰；顶峰', note: '左边是山，表示与山有关。' },
      '蜂': { meaning: '蜜蜂；蜂类', note: '左边是虫，表示与昆虫有关。' },
    } },
    'xiu-ti': { title: '休与体', mnemonic: '休像人靠着木头休息；体右边的本多了底横。', items: {
      '休': { meaning: '休息；暂停', note: '右边是木，底部没有额外横画。' },
      '体': { meaning: '身体；体', note: '右边是本，底部多一笔短横。' },
    } },
    'sa-jiu': { title: '洒与酒', mnemonic: '洒由氵和西组成；酒由氵和酉组成，酉底部有横画。', items: {
      '洒': { meaning: '洒；泼', note: '右边是西，内部底部没有横画。' },
      '酒': { meaning: '酒；酒类', note: '酉的底部多一笔横画。' },
    } },
  },
}

export function getVisualConfusableCopy(language: string | undefined, clusterId: string): ClusterCopy | undefined {
  if (language !== 'en' && language !== 'zh') return undefined
  return visualConfusablesContent[language][clusterId]
}
