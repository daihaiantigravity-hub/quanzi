import type { CustomEntryRecord, PracticeItem, ScriptSystem, SessionMode } from '../types/domain.types'
import {
  buildVisualConfusableItems,
  VISUAL_CONFUSABLES_SET,
} from './visualConfusables'
import { buildKangxiRadicalItems, KANGXI_RADICAL_SETS } from './kangxiRadicals'
import { isHskGlyphAvailable, lookupHskItemByCardId } from './hskCatalog'
import {
  lexiconToPracticeItem,
  STARTER_LEXICON,
  STARTER_STROKE_GLYPHS,
  type LexiconEntry,
} from './lexiconFixture'

export interface StudySetDefinition {
  id: string
  coverChar: string
  titleVi: string
  titleEn: string
  descriptionVi: string
  descriptionEn: string
  sourceLabel: string
  items: PracticeItem[]
}

const BASIC_ENTRY_IDS = [
  'lex-一',
  'lex-十',
  'lex-人',
  'lex-大',
  'lex-好',
  'lex-你',
  'lex-永',
  'lex-国',
  'lex-学',
  'lex-谢',
  'lex-你好',
  'lex-谢谢',
  'lex-世界',
]

export function getLexiconEntryById(entryId: string): LexiconEntry | undefined {
  return STARTER_LEXICON.find((e) => e.entryId === entryId)
}

export function buildBasicSetItems(script: ScriptSystem = 'simplified'): PracticeItem[] {
  return BASIC_ENTRY_IDS.map((id) => getLexiconEntryById(id))
    .filter((e): e is LexiconEntry => Boolean(e))
    .map((e) => lexiconToPracticeItem(e, script))
}

export const BASIC_ITEMS: PracticeItem[] = buildBasicSetItems('simplified')

export const BASIC_SET: StudySetDefinition = {
  id: 'basic-core',
  coverChar: '一',
  titleVi: 'Cơ bản',
  titleEn: 'Basics',
  descriptionVi:
    '13 chữ và từ thông dụng đầu tiên để làm quen bút thuận, gồm cả từ ghép như 你好 và 谢谢.',
  descriptionEn:
    '13 everyday characters and words to get started, including compounds like 你好 and 谢谢.',
  sourceLabel: 'hanzi-writer-data / quanzi-starter-v1',
  items: BASIC_ITEMS,
}

interface CuratedSetEntry {
  simplified: string
  traditional: string
  pinyin: string
  meaningVi: string
  meaningEn: string
}

const NUMBER_ENTRIES: CuratedSetEntry[] = [
  { simplified: '一', traditional: '一', pinyin: 'yī', meaningVi: 'một', meaningEn: 'one' },
  { simplified: '八', traditional: '八', pinyin: 'bā', meaningVi: 'tám', meaningEn: 'eight' },
  { simplified: '零', traditional: '零', pinyin: 'líng', meaningVi: 'số không', meaningEn: 'zero' },
  { simplified: '二', traditional: '二', pinyin: 'èr', meaningVi: 'hai', meaningEn: 'two' },
  { simplified: '三', traditional: '三', pinyin: 'sān', meaningVi: 'ba', meaningEn: 'three' },
  { simplified: '四', traditional: '四', pinyin: 'sì', meaningVi: 'bốn', meaningEn: 'four' },
  { simplified: '五', traditional: '五', pinyin: 'wǔ', meaningVi: 'năm', meaningEn: 'five' },
  { simplified: '六', traditional: '六', pinyin: 'liù', meaningVi: 'sáu', meaningEn: 'six' },
  { simplified: '七', traditional: '七', pinyin: 'qī', meaningVi: 'bảy', meaningEn: 'seven' },
  { simplified: '九', traditional: '九', pinyin: 'jiǔ', meaningVi: 'chín', meaningEn: 'nine' },
  { simplified: '十', traditional: '十', pinyin: 'shí', meaningVi: 'mười', meaningEn: 'ten; 10' },
  { simplified: '百', traditional: '百', pinyin: 'bǎi', meaningVi: 'trăm', meaningEn: 'hundred' },
  { simplified: '千', traditional: '千', pinyin: 'qiān', meaningVi: 'nghìn', meaningEn: 'thousand' },
  { simplified: '万', traditional: '萬', pinyin: 'wàn', meaningVi: 'vạn; mười nghìn', meaningEn: 'ten thousand' },
  { simplified: '亿', traditional: '億', pinyin: 'yì', meaningVi: 'một trăm triệu', meaningEn: '100 million' },
  { simplified: '两', traditional: '兩', pinyin: 'liǎng', meaningVi: 'hai (lượng từ)', meaningEn: 'two' },
  { simplified: '几', traditional: '幾', pinyin: 'jǐ', meaningVi: 'mấy; bao nhiêu', meaningEn: 'how many; how much' },
  { simplified: '第', traditional: '第', pinyin: 'dì', meaningVi: 'tiền tố chỉ số thứ tự', meaningEn: 'ordinal number marker' },
  { simplified: '半', traditional: '半', pinyin: 'bàn', meaningVi: 'một nửa', meaningEn: 'half' },
  { simplified: '倍', traditional: '倍', pinyin: 'bèi', meaningVi: 'lần; gấp', meaningEn: 'times; -fold' },
  { simplified: '分之', traditional: '分之', pinyin: 'fēn zhī', meaningVi: 'dùng để biểu thị phân số', meaningEn: '(indicates a fraction)' },
  { simplified: '点', traditional: '點', pinyin: 'diǎn', meaningVi: 'điểm; dấu chấm; giờ', meaningEn: 'point; dot; o’clock' },
]

const PEOPLE_ENTRIES: CuratedSetEntry[] = [
  { simplified: '女儿', traditional: '女兒', pinyin: 'nǚ ér', meaningVi: 'con gái', meaningEn: 'daughter' },
  { simplified: '我', traditional: '我', pinyin: 'wǒ', meaningVi: 'tôi; mình', meaningEn: 'I; me' },
  { simplified: '你', traditional: '你', pinyin: 'nǐ', meaningVi: 'bạn; cậu', meaningEn: 'you' },
  { simplified: '他', traditional: '他', pinyin: 'tā', meaningVi: 'anh ấy; ông ấy', meaningEn: 'he; him' },
  { simplified: '外公', traditional: '外公', pinyin: 'wài gōng', meaningVi: 'ông ngoại', meaningEn: 'maternal grandfather' },
  { simplified: '家人', traditional: '家人', pinyin: 'jiā rén', meaningVi: 'người nhà; thành viên gia đình', meaningEn: 'family member' },
  { simplified: '男人', traditional: '男人', pinyin: 'nán rén', meaningVi: 'đàn ông', meaningEn: 'man; men' },
  { simplified: '她', traditional: '她', pinyin: 'tā', meaningVi: 'cô ấy; bà ấy', meaningEn: 'she; her' },
  { simplified: '爸爸', traditional: '爸爸', pinyin: 'bà ba', meaningVi: 'bố; ba', meaningEn: 'dad; father' },
  { simplified: '妈妈', traditional: '媽媽', pinyin: 'mā ma', meaningVi: 'mẹ', meaningEn: 'mom; mother' },
  { simplified: '哥哥', traditional: '哥哥', pinyin: 'gē ge', meaningVi: 'anh trai', meaningEn: 'older brother' },
  { simplified: '姐姐', traditional: '姐姐', pinyin: 'jiě jie', meaningVi: 'chị gái', meaningEn: 'older sister' },
  { simplified: '弟弟', traditional: '弟弟', pinyin: 'dì di', meaningVi: 'em trai', meaningEn: 'younger brother' },
  { simplified: '妹妹', traditional: '妹妹', pinyin: 'mèi mei', meaningVi: 'em gái', meaningEn: 'younger sister' },
  { simplified: '爷爷', traditional: '爺爺', pinyin: 'yé ye', meaningVi: 'ông nội', meaningEn: 'paternal grandfather' },
  { simplified: '奶奶', traditional: '奶奶', pinyin: 'nǎi nai', meaningVi: 'bà nội', meaningEn: 'paternal grandmother' },
  { simplified: '儿子', traditional: '兒子', pinyin: 'ér zi', meaningVi: 'con trai', meaningEn: 'son' },
  { simplified: '孩子', traditional: '孩子', pinyin: 'hái zi', meaningVi: 'đứa trẻ; con', meaningEn: 'child' },
  { simplified: '老师', traditional: '老師', pinyin: 'lǎo shī', meaningVi: 'giáo viên; thầy cô', meaningEn: 'teacher' },
  { simplified: '同学', traditional: '同學', pinyin: 'tóng xué', meaningVi: 'bạn học; bạn cùng lớp', meaningEn: 'classmate' },
  { simplified: '朋友', traditional: '朋友', pinyin: 'péng you', meaningVi: 'bạn bè', meaningEn: 'friend' },
  { simplified: '人', traditional: '人', pinyin: 'rén', meaningVi: 'người; con người', meaningEn: 'person; people' },
  { simplified: '女人', traditional: '女人', pinyin: 'nǚ rén', meaningVi: 'phụ nữ', meaningEn: 'woman' },
  { simplified: '我们', traditional: '我們', pinyin: 'wǒ men', meaningVi: 'chúng tôi; chúng ta', meaningEn: 'we; us' },
  { simplified: '你们', traditional: '你們', pinyin: 'nǐ men', meaningVi: 'các bạn; mọi người', meaningEn: 'you (plural)' },
  { simplified: '他们', traditional: '他們', pinyin: 'tā men', meaningVi: 'họ; bọn họ', meaningEn: 'they; them' },
  { simplified: '外婆', traditional: '外婆', pinyin: 'wài pó', meaningVi: 'bà ngoại', meaningEn: 'maternal grandmother' },
  { simplified: '家', traditional: '家', pinyin: 'jiā', meaningVi: 'nhà; gia đình', meaningEn: 'home; family' },
  { simplified: '男孩', traditional: '男孩', pinyin: 'nán hái', meaningVi: 'bé trai; con trai', meaningEn: 'boy' },
  { simplified: '女孩', traditional: '女孩', pinyin: 'nǚ hái', meaningVi: 'bé gái; con gái', meaningEn: 'girl' },
]

const DAILY_ACTIVITIES_ENTRIES: CuratedSetEntry[] = [
  { simplified: '上学', traditional: '上學', pinyin: 'shàng xué', meaningVi: 'đi học', meaningEn: 'go to school' },
  { simplified: '洗澡', traditional: '洗澡', pinyin: 'xǐ zǎo', meaningVi: 'tắm', meaningEn: 'bathe; take a shower' },
  { simplified: '做作业', traditional: '做作業', pinyin: 'zuò zuò yè', meaningVi: 'làm bài tập', meaningEn: 'do homework' },
  { simplified: '看书', traditional: '看書', pinyin: 'kàn shū', meaningVi: 'đọc sách; học bài', meaningEn: 'read; study' },
  { simplified: '起床', traditional: '起床', pinyin: 'qǐ chuáng', meaningVi: 'thức dậy; ra khỏi giường', meaningEn: 'get out of bed' },
  { simplified: '睡觉', traditional: '睡覺', pinyin: 'shuì jiào', meaningVi: 'đi ngủ; ngủ', meaningEn: 'go to bed; sleep' },
  { simplified: '吃饭', traditional: '吃飯', pinyin: 'chī fàn', meaningVi: 'ăn cơm; dùng bữa', meaningEn: 'have a meal' },
  { simplified: '喝水', traditional: '喝水', pinyin: 'hē shuǐ', meaningVi: 'uống nước', meaningEn: 'drink water' },
  { simplified: '下课', traditional: '下課', pinyin: 'xià kè', meaningVi: 'tan học; hết tiết', meaningEn: 'finish class' },
  { simplified: '回家', traditional: '回家', pinyin: 'huí jiā', meaningVi: 'về nhà', meaningEn: 'return home' },
  { simplified: '刷牙', traditional: '刷牙', pinyin: 'shuā yá', meaningVi: 'đánh răng', meaningEn: 'brush one’s teeth' },
  { simplified: '换衣服', traditional: '換衣服', pinyin: 'huàn yī fu', meaningVi: 'thay quần áo', meaningEn: 'change clothes' },
  { simplified: '写字', traditional: '寫字', pinyin: 'xiě zì', meaningVi: 'viết chữ; viết tay', meaningEn: 'write by hand' },
  { simplified: '读书', traditional: '讀書', pinyin: 'dú shū', meaningVi: 'đọc sách; đi học', meaningEn: 'read a book; study' },
  { simplified: '学习', traditional: '學習', pinyin: 'xué xí', meaningVi: 'học; học tập', meaningEn: 'learn; study' },
  { simplified: '玩游戏', traditional: '玩遊戲', pinyin: 'wán yóu xì', meaningVi: 'chơi trò chơi', meaningEn: 'play games' },
  { simplified: '听音乐', traditional: '聽音樂', pinyin: 'tīng yīn yuè', meaningVi: 'nghe nhạc', meaningEn: 'listen to music' },
  { simplified: '买东西', traditional: '買東西', pinyin: 'mǎi dōng xī', meaningVi: 'mua sắm; mua đồ', meaningEn: 'go shopping' },
  { simplified: '打扫', traditional: '打掃', pinyin: 'dǎ sǎo', meaningVi: 'quét dọn; lau dọn', meaningEn: 'clean; sweep' },
  { simplified: '开灯', traditional: '開燈', pinyin: 'kāi dēng', meaningVi: 'bật đèn', meaningEn: 'turn on the light' },
  { simplified: '关灯', traditional: '關燈', pinyin: 'guān dēng', meaningVi: 'tắt đèn', meaningEn: 'turn off the light' },
  { simplified: '坐车', traditional: '坐車', pinyin: 'zuò chē', meaningVi: 'đi xe; đi bằng xe', meaningEn: 'take a car; ride' },
  { simplified: '走路', traditional: '走路', pinyin: 'zǒu lù', meaningVi: 'đi bộ', meaningEn: 'walk' },
  { simplified: '运动', traditional: '運動', pinyin: 'yùn dòng', meaningVi: 'vận động; tập thể dục', meaningEn: 'exercise; move' },
  { simplified: '休息', traditional: '休息', pinyin: 'xiū xi', meaningVi: 'nghỉ ngơi', meaningEn: 'rest' },
  { simplified: '上网', traditional: '上網', pinyin: 'shàng wǎng', meaningVi: 'lên mạng; truy cập mạng', meaningEn: 'go online' },
  { simplified: '洗脸', traditional: '洗臉', pinyin: 'xǐ liǎn', meaningVi: 'rửa mặt', meaningEn: 'wash one’s face' },
  { simplified: '做饭', traditional: '做飯', pinyin: 'zuò fàn', meaningVi: 'nấu ăn; chuẩn bị bữa ăn', meaningEn: 'prepare a meal; cook' },
  { simplified: '看电视', traditional: '看電視', pinyin: 'kàn diàn shì', meaningVi: 'xem ti vi', meaningEn: 'watch television' },
  { simplified: '上厕所', traditional: '上廁所', pinyin: 'shàng cè suǒ', meaningVi: 'đi vệ sinh', meaningEn: 'go to the bathroom' },
]

const PLACES_ENTRIES: CuratedSetEntry[] = [
  { simplified: '公园', traditional: '公園', pinyin: 'gōng yuán', meaningVi: 'công viên', meaningEn: 'park' },
  { simplified: '家', traditional: '家', pinyin: 'jiā', meaningVi: 'nhà; gia đình', meaningEn: 'home; family' },
  { simplified: '学校', traditional: '學校', pinyin: 'xué xiào', meaningVi: 'trường học', meaningEn: 'school' },
  { simplified: '教室', traditional: '教室', pinyin: 'jiào shì', meaningVi: 'lớp học; phòng học', meaningEn: 'classroom' },
  { simplified: '图书馆', traditional: '圖書館', pinyin: 'tú shū guǎn', meaningVi: 'thư viện', meaningEn: 'library' },
  { simplified: '餐厅', traditional: '餐廳', pinyin: 'cān tīng', meaningVi: 'nhà ăn; nhà hàng', meaningEn: 'dining hall; restaurant' },
  { simplified: '商店', traditional: '商店', pinyin: 'shāng diàn', meaningVi: 'cửa hàng; tiệm', meaningEn: 'store; shop' },
  { simplified: '超市', traditional: '超市', pinyin: 'chāo shì', meaningVi: 'siêu thị', meaningEn: 'supermarket' },
  { simplified: '医院', traditional: '醫院', pinyin: 'yī yuàn', meaningVi: 'bệnh viện', meaningEn: 'hospital' },
  { simplified: '银行', traditional: '銀行', pinyin: 'yín háng', meaningVi: 'ngân hàng', meaningEn: 'bank' },
  { simplified: '车站', traditional: '車站', pinyin: 'chē zhàn', meaningVi: 'nhà ga; trạm xe', meaningEn: 'station' },
  { simplified: '火车站', traditional: '火車站', pinyin: 'huǒ chē zhàn', meaningVi: 'ga tàu hỏa', meaningEn: 'train station' },
  { simplified: '机场', traditional: '機場', pinyin: 'jī chǎng', meaningVi: 'sân bay', meaningEn: 'airport' },
  { simplified: '洗手间', traditional: '洗手間', pinyin: 'xǐ shǒu jiān', meaningVi: 'nhà vệ sinh', meaningEn: 'toilet; washroom' },
  { simplified: '房间', traditional: '房間', pinyin: 'fáng jiān', meaningVi: 'căn phòng', meaningEn: 'room' },
  { simplified: '厨房', traditional: '廚房', pinyin: 'chú fáng', meaningVi: 'nhà bếp', meaningEn: 'kitchen' },
  { simplified: '客厅', traditional: '客廳', pinyin: 'kè tīng', meaningVi: 'phòng khách', meaningEn: 'living room' },
  { simplified: '办公室', traditional: '辦公室', pinyin: 'bàn gōng shì', meaningVi: 'văn phòng', meaningEn: 'office' },
  { simplified: '饭店', traditional: '飯店', pinyin: 'fàn diàn', meaningVi: 'nhà hàng; khách sạn', meaningEn: 'restaurant; hotel' },
  { simplified: '旅馆', traditional: '旅館', pinyin: 'lǚ guǎn', meaningVi: 'nhà trọ; khách sạn', meaningEn: 'hotel' },
  { simplified: '动物园', traditional: '動物園', pinyin: 'dòng wù yuán', meaningVi: 'vườn thú', meaningEn: 'zoo' },
  { simplified: '游泳池', traditional: '游泳池', pinyin: 'yóu yǒng chí', meaningVi: 'hồ bơi', meaningEn: 'swimming pool' },
  { simplified: '体育馆', traditional: '體育館', pinyin: 'tǐ yù guǎn', meaningVi: 'nhà thi đấu; phòng tập', meaningEn: 'gym; gymnasium' },
  { simplified: '邮局', traditional: '郵局', pinyin: 'yóu jú', meaningVi: 'bưu điện', meaningEn: 'post office' },
  { simplified: '街道', traditional: '街道', pinyin: 'jiē dào', meaningVi: 'đường phố; con phố', meaningEn: 'street' },
  { simplified: '广场', traditional: '廣場', pinyin: 'guǎng chǎng', meaningVi: 'quảng trường', meaningEn: 'public square; plaza' },
  { simplified: '山', traditional: '山', pinyin: 'shān', meaningVi: 'núi', meaningEn: 'mountain; hill' },
  { simplified: '海', traditional: '海', pinyin: 'hǎi', meaningVi: 'biển; đại dương', meaningEn: 'sea; ocean' },
  { simplified: '路口', traditional: '路口', pinyin: 'lù kǒu', meaningVi: 'ngã đường; giao lộ', meaningEn: 'crossing; intersection' },
  { simplified: '公司', traditional: '公司', pinyin: 'gōng sī', meaningVi: 'công ty', meaningEn: 'company' },
]

const VERB_ENTRIES: CuratedSetEntry[] = [
  { simplified: '是', traditional: '是', pinyin: 'shì', meaningVi: 'là; đúng', meaningEn: 'be; is' },
  { simplified: '有', traditional: '有', pinyin: 'yǒu', meaningVi: 'có', meaningEn: 'have; there is' },
  { simplified: '没有', traditional: '沒有', pinyin: 'méi yǒu', meaningVi: 'không có; chưa có', meaningEn: 'not have; there is not' },
  { simplified: '去', traditional: '去', pinyin: 'qù', meaningVi: 'đi', meaningEn: 'go' },
  { simplified: '来', traditional: '來', pinyin: 'lái', meaningVi: 'đến; tới', meaningEn: 'come' },
  { simplified: '要', traditional: '要', pinyin: 'yào', meaningVi: 'muốn; cần', meaningEn: 'want; need' },
  { simplified: '想', traditional: '想', pinyin: 'xiǎng', meaningVi: 'nghĩ; muốn', meaningEn: 'think; want' },
  { simplified: '能', traditional: '能', pinyin: 'néng', meaningVi: 'có thể; có khả năng', meaningEn: 'can; be able to' },
  { simplified: '会', traditional: '會', pinyin: 'huì', meaningVi: 'biết; có thể; sẽ', meaningEn: 'can; know how; will' },
  { simplified: '喜欢', traditional: '喜歡', pinyin: 'xǐ huan', meaningVi: 'thích', meaningEn: 'like' },
  { simplified: '知道', traditional: '知道', pinyin: 'zhī dào', meaningVi: 'biết', meaningEn: 'know' },
  { simplified: '觉得', traditional: '覺得', pinyin: 'jué de', meaningVi: 'nghĩ rằng; cảm thấy', meaningEn: 'think; feel' },
  { simplified: '认识', traditional: '認識', pinyin: 'rèn shi', meaningVi: 'quen biết; nhận ra', meaningEn: 'know; recognize' },
  { simplified: '看', traditional: '看', pinyin: 'kàn', meaningVi: 'nhìn; xem; đọc', meaningEn: 'look; see; read' },
  { simplified: '听', traditional: '聽', pinyin: 'tīng', meaningVi: 'nghe', meaningEn: 'listen; hear' },
  { simplified: '说', traditional: '說', pinyin: 'shuō', meaningVi: 'nói', meaningEn: 'speak; say' },
  { simplified: '吃', traditional: '吃', pinyin: 'chī', meaningVi: 'ăn', meaningEn: 'eat' },
  { simplified: '喝', traditional: '喝', pinyin: 'hē', meaningVi: 'uống', meaningEn: 'drink' },
  { simplified: '睡', traditional: '睡', pinyin: 'shuì', meaningVi: 'ngủ; nằm ngủ', meaningEn: 'sleep; lie down' },
  { simplified: '起床', traditional: '起床', pinyin: 'qǐ chuáng', meaningVi: 'thức dậy; ra khỏi giường', meaningEn: 'get out of bed' },
  { simplified: '上学', traditional: '上學', pinyin: 'shàng xué', meaningVi: 'đi học', meaningEn: 'go to school' },
  { simplified: '下课', traditional: '下課', pinyin: 'xià kè', meaningVi: 'tan học; hết tiết', meaningEn: 'finish class' },
  { simplified: '回家', traditional: '回家', pinyin: 'huí jiā', meaningVi: 'về nhà', meaningEn: 'return home' },
  { simplified: '学习', traditional: '學習', pinyin: 'xué xí', meaningVi: 'học; học tập', meaningEn: 'learn; study' },
  { simplified: '写', traditional: '寫', pinyin: 'xiě', meaningVi: 'viết', meaningEn: 'write' },
  { simplified: '读', traditional: '讀', pinyin: 'dú', meaningVi: 'đọc', meaningEn: 'read' },
  { simplified: '打', traditional: '打', pinyin: 'dǎ', meaningVi: 'đánh; làm (trong một số từ ghép)', meaningEn: 'hit; do (in compounds)' },
  { simplified: '做', traditional: '做', pinyin: 'zuò', meaningVi: 'làm; thực hiện', meaningEn: 'do; make' },
  { simplified: '等', traditional: '等', pinyin: 'děng', meaningVi: 'đợi; chờ', meaningEn: 'wait for' },
  { simplified: '给', traditional: '給', pinyin: 'gěi', meaningVi: 'cho; đưa cho', meaningEn: 'give; to' },
]

const ADJECTIVE_ENTRIES: CuratedSetEntry[] = [
  { simplified: '小', traditional: '小', pinyin: 'xiǎo', meaningVi: 'nhỏ; bé', meaningEn: 'small; little' },
  { simplified: '难', traditional: '難', pinyin: 'nán', meaningVi: 'khó', meaningEn: 'difficult' },
  { simplified: '大', traditional: '大', pinyin: 'dà', meaningVi: 'to; lớn', meaningEn: 'big; large' },
  { simplified: '多', traditional: '多', pinyin: 'duō', meaningVi: 'nhiều', meaningEn: 'many; much' },
  { simplified: '少', traditional: '少', pinyin: 'shǎo', meaningVi: 'ít', meaningEn: 'few; little' },
  { simplified: '长', traditional: '長', pinyin: 'cháng', meaningVi: 'dài', meaningEn: 'long' },
  { simplified: '短', traditional: '短', pinyin: 'duǎn', meaningVi: 'ngắn', meaningEn: 'short' },
  { simplified: '高', traditional: '高', pinyin: 'gāo', meaningVi: 'cao', meaningEn: 'tall; high' },
  { simplified: '低', traditional: '低', pinyin: 'dī', meaningVi: 'thấp', meaningEn: 'low' },
  { simplified: '快', traditional: '快', pinyin: 'kuài', meaningVi: 'nhanh', meaningEn: 'fast; quick' },
  { simplified: '慢', traditional: '慢', pinyin: 'màn', meaningVi: 'chậm', meaningEn: 'slow' },
  { simplified: '热', traditional: '熱', pinyin: 'rè', meaningVi: 'nóng', meaningEn: 'hot' },
  { simplified: '冷', traditional: '冷', pinyin: 'lěng', meaningVi: 'lạnh', meaningEn: 'cold' },
  { simplified: '新', traditional: '新', pinyin: 'xīn', meaningVi: 'mới', meaningEn: 'new' },
  { simplified: '旧', traditional: '舊', pinyin: 'jiù', meaningVi: 'cũ', meaningEn: 'old' },
  { simplified: '好', traditional: '好', pinyin: 'hǎo', meaningVi: 'tốt; khỏe', meaningEn: 'good; well' },
  { simplified: '坏', traditional: '壞', pinyin: 'huài', meaningVi: 'xấu; tệ', meaningEn: 'bad' },
  { simplified: '漂亮', traditional: '漂亮', pinyin: 'piào liang', meaningVi: 'đẹp; xinh', meaningEn: 'pretty; beautiful' },
  { simplified: '丑', traditional: '醜', pinyin: 'chǒu', meaningVi: 'xấu; khó coi', meaningEn: 'ugly' },
  { simplified: '容易', traditional: '容易', pinyin: 'róng yì', meaningVi: 'dễ dàng', meaningEn: 'easy' },
  { simplified: '贵', traditional: '貴', pinyin: 'guì', meaningVi: 'đắt', meaningEn: 'expensive' },
  { simplified: '便宜', traditional: '便宜', pinyin: 'pián yi', meaningVi: 'rẻ', meaningEn: 'cheap' },
  { simplified: '累', traditional: '累', pinyin: 'lèi', meaningVi: 'mệt', meaningEn: 'tired' },
  { simplified: '饿', traditional: '餓', pinyin: 'è', meaningVi: 'đói', meaningEn: 'hungry' },
  { simplified: '饱', traditional: '飽', pinyin: 'bǎo', meaningVi: 'no', meaningEn: 'full' },
  { simplified: '聪明', traditional: '聰明', pinyin: 'cōng ming', meaningVi: 'thông minh', meaningEn: 'intelligent' },
  { simplified: '笨', traditional: '笨', pinyin: 'bèn', meaningVi: 'ngốc; vụng về', meaningEn: 'stupid' },
  { simplified: '忙', traditional: '忙', pinyin: 'máng', meaningVi: 'bận', meaningEn: 'busy' },
  { simplified: '开心', traditional: '開心', pinyin: 'kāi xīn', meaningVi: 'vui vẻ; vui', meaningEn: 'happy' },
  { simplified: '难过', traditional: '難過', pinyin: 'nán guò', meaningVi: 'buồn; đau lòng', meaningEn: 'sad' },
]

const FOOD_ENTRIES: CuratedSetEntry[] = [
  { simplified: '炒饭', traditional: '炒飯', pinyin: 'chǎo fàn', meaningVi: 'cơm chiên', meaningEn: 'fried rice' },
  { simplified: '烧麦', traditional: '燒賣', pinyin: 'shāo mài', meaningVi: 'xíu mại', meaningEn: 'shaomai dumplings' },
  { simplified: '豆腐', traditional: '豆腐', pinyin: 'dòu fu', meaningVi: 'đậu phụ', meaningEn: 'tofu; bean curd' },
  { simplified: '饭', traditional: '飯', pinyin: 'fàn', meaningVi: 'cơm; bữa ăn', meaningEn: 'cooked rice; meal' },
  { simplified: '面条', traditional: '麵條', pinyin: 'miàn tiáo', meaningVi: 'mì; mì sợi', meaningEn: 'noodles' },
  { simplified: '包子', traditional: '包子', pinyin: 'bāo zi', meaningVi: 'bánh bao', meaningEn: 'steamed bun; baozi' },
  { simplified: '饺子', traditional: '餃子', pinyin: 'jiǎo zi', meaningVi: 'bánh chẻo; sủi cảo', meaningEn: 'dumplings' },
  { simplified: '馄饨', traditional: '餛飩', pinyin: 'hún tun', meaningVi: 'hoành thánh', meaningEn: 'wonton' },
  { simplified: '粽子', traditional: '粽子', pinyin: 'zòng zi', meaningVi: 'bánh ú; bánh gạo nếp gói lá', meaningEn: 'glutinous rice dumpling' },
  { simplified: '年糕', traditional: '年糕', pinyin: 'nián gāo', meaningVi: 'bánh tổ; bánh gạo', meaningEn: 'rice cake' },
  { simplified: '春卷', traditional: '春卷', pinyin: 'chūn juǎn', meaningVi: 'chả giò; nem cuốn', meaningEn: 'spring roll; egg roll' },
  { simplified: '酸辣汤', traditional: '酸辣湯', pinyin: 'suān là tāng', meaningVi: 'canh chua cay', meaningEn: 'hot and sour soup' },
  { simplified: '麻婆豆腐', traditional: '麻婆豆腐', pinyin: 'má pó dòu fu', meaningVi: 'đậu phụ Ma Bà', meaningEn: 'mapo tofu' },
  { simplified: '宫保鸡丁', traditional: '宮保雞丁', pinyin: 'gōng bǎo jī dīng', meaningVi: 'gà xào Kung Pao', meaningEn: 'Kung Pao chicken' },
  { simplified: '红烧肉', traditional: '紅燒肉', pinyin: 'hóng shāo ròu', meaningVi: 'thịt heo kho đỏ', meaningEn: 'red-braised pork' },
  { simplified: '鱼香肉丝', traditional: '魚香肉絲', pinyin: 'yú xiāng ròu sī', meaningVi: 'thịt heo xé vị cá', meaningEn: 'fish-fragrant shredded pork' },
  { simplified: '担担面', traditional: '擔擔麵', pinyin: 'dàn dàn miàn', meaningVi: 'mì Đan Đan', meaningEn: 'Sichuan dan dan noodles' },
  { simplified: '羊肉串', traditional: '羊肉串', pinyin: 'yáng ròu chuàn', meaningVi: 'thịt cừu xiên nướng', meaningEn: 'lamb kebab' },
  { simplified: '油条', traditional: '油條', pinyin: 'yóu tiáo', meaningVi: 'quẩy; bánh dầu cháo quẩy', meaningEn: 'deep-fried dough stick' },
  { simplified: '咕噜肉', traditional: '咕嚕肉', pinyin: 'gū lū ròu', meaningVi: 'thịt heo chua ngọt', meaningEn: 'sweet and sour pork' },
  { simplified: '蛋炒饭', traditional: '蛋炒飯', pinyin: 'dàn chǎo fàn', meaningVi: 'cơm chiên trứng', meaningEn: 'egg fried rice' },
  { simplified: '叉烧', traditional: '叉燒', pinyin: 'chā shāo', meaningVi: 'thịt xá xíu', meaningEn: 'char siu; barbecued pork' },
  { simplified: '小笼包', traditional: '小籠包', pinyin: 'xiǎo lóng bāo', meaningVi: 'tiểu long bao; bánh bao súp', meaningEn: 'steamed soup dumplings' },
  { simplified: '粥', traditional: '粥', pinyin: 'zhōu', meaningVi: 'cháo', meaningEn: 'congee; rice porridge' },
  { simplified: '鸡汤', traditional: '雞湯', pinyin: 'jī tāng', meaningVi: 'canh gà', meaningEn: 'chicken soup' },
  { simplified: '酱油', traditional: '醬油', pinyin: 'jiàng yóu', meaningVi: 'nước tương; xì dầu', meaningEn: 'soy sauce' },
  { simplified: '醋', traditional: '醋', pinyin: 'cù', meaningVi: 'giấm', meaningEn: 'vinegar' },
  { simplified: '炒面', traditional: '炒麵', pinyin: 'chǎo miàn', meaningVi: 'mì xào', meaningEn: 'stir-fried noodles' },
  { simplified: '烧烤', traditional: '燒烤', pinyin: 'shāo kǎo', meaningVi: 'đồ nướng; nướng', meaningEn: 'barbecue; roast' },
  { simplified: '豆浆', traditional: '豆漿', pinyin: 'dòu jiāng', meaningVi: 'sữa đậu nành', meaningEn: 'soy milk' },
]

const TIME_ENTRIES: CuratedSetEntry[] = [
  { simplified: '星期', traditional: '星期', pinyin: 'xīng qī', meaningVi: 'tuần; thứ', meaningEn: 'week' },
  { simplified: '今天', traditional: '今天', pinyin: 'jīn tiān', meaningVi: 'hôm nay', meaningEn: 'today' },
  { simplified: '明天', traditional: '明天', pinyin: 'míng tiān', meaningVi: 'ngày mai', meaningEn: 'tomorrow' },
  { simplified: '早上', traditional: '早上', pinyin: 'zǎo shàng', meaningVi: 'buổi sáng sớm', meaningEn: 'early morning' },
  { simplified: '晚上', traditional: '晚上', pinyin: 'wǎn shàng', meaningVi: 'buổi tối', meaningEn: 'evening' },
  { simplified: '分', traditional: '分', pinyin: 'fēn', meaningVi: 'phút; chia', meaningEn: 'minute; divide' },
  { simplified: '时候', traditional: '時候', pinyin: 'shí hou', meaningVi: 'thời gian; lúc', meaningEn: 'time; moment' },
  { simplified: '现在', traditional: '現在', pinyin: 'xiàn zài', meaningVi: 'bây giờ; hiện tại', meaningEn: 'now' },
  { simplified: '昨天', traditional: '昨天', pinyin: 'zuó tiān', meaningVi: 'hôm qua', meaningEn: 'yesterday' },
  { simplified: '上午', traditional: '上午', pinyin: 'shàng wǔ', meaningVi: 'buổi sáng', meaningEn: 'morning; a.m.' },
  { simplified: '中午', traditional: '中午', pinyin: 'zhōng wǔ', meaningVi: 'buổi trưa', meaningEn: 'noon; midday' },
  { simplified: '下午', traditional: '下午', pinyin: 'xià wǔ', meaningVi: 'buổi chiều', meaningEn: 'afternoon; p.m.' },
  { simplified: '夜里', traditional: '夜裡', pinyin: 'yè lǐ', meaningVi: 'ban đêm; trong đêm', meaningEn: 'during the night' },
  { simplified: '月', traditional: '月', pinyin: 'yuè', meaningVi: 'tháng; mặt trăng', meaningEn: 'month; moon' },
  { simplified: '年', traditional: '年', pinyin: 'nián', meaningVi: 'năm', meaningEn: 'year' },
  { simplified: '日', traditional: '日', pinyin: 'rì', meaningVi: 'ngày; mặt trời', meaningEn: 'day; sun' },
  { simplified: '点', traditional: '點', pinyin: 'diǎn', meaningVi: 'giờ; điểm; chấm', meaningEn: 'o’clock; point; dot' },
  { simplified: '秒', traditional: '秒', pinyin: 'miǎo', meaningVi: 'giây', meaningEn: 'second' },
  { simplified: '小时', traditional: '小時', pinyin: 'xiǎo shí', meaningVi: 'giờ; tiếng đồng hồ', meaningEn: 'hour' },
  { simplified: '每天', traditional: '每天', pinyin: 'měi tiān', meaningVi: 'mỗi ngày; hằng ngày', meaningEn: 'every day' },
  { simplified: '周末', traditional: '週末', pinyin: 'zhōu mò', meaningVi: 'cuối tuần', meaningEn: 'weekend' },
  { simplified: '星期一', traditional: '星期一', pinyin: 'xīng qī yī', meaningVi: 'thứ Hai', meaningEn: 'Monday' },
  { simplified: '今天晚上', traditional: '今天晚上', pinyin: 'jīn tiān wǎn shàng', meaningVi: 'tối nay', meaningEn: 'tonight' },
  { simplified: '明天早上', traditional: '明天早上', pinyin: 'míng tiān zǎo shàng', meaningVi: 'sáng mai', meaningEn: 'tomorrow morning' },
  { simplified: '早', traditional: '早', pinyin: 'zǎo', meaningVi: 'sớm; buổi sáng', meaningEn: 'early; morning' },
  { simplified: '晚', traditional: '晚', pinyin: 'wǎn', meaningVi: 'muộn; buổi tối', meaningEn: 'late; evening' },
  { simplified: '分钟', traditional: '分鐘', pinyin: 'fēn zhōng', meaningVi: 'phút', meaningEn: 'minute' },
  { simplified: '时间', traditional: '時間', pinyin: 'shí jiān', meaningVi: 'thời gian', meaningEn: 'time' },
  { simplified: '星期五', traditional: '星期五', pinyin: 'xīng qī wǔ', meaningVi: 'thứ Sáu', meaningEn: 'Friday' },
  { simplified: '星期天', traditional: '星期天', pinyin: 'xīng qī tiān', meaningVi: 'Chủ nhật', meaningEn: 'Sunday' },
]

const SCHOOL_TERMS_ENTRIES: CuratedSetEntry[] = [
  { simplified: '学生', traditional: '學生', pinyin: 'xué shēng', meaningVi: 'học sinh; sinh viên', meaningEn: 'student' },
  { simplified: '课室', traditional: '課室', pinyin: 'kè shì', meaningVi: 'phòng học; lớp học', meaningEn: 'classroom' },
  { simplified: '老师', traditional: '老師', pinyin: 'lǎo shī', meaningVi: 'giáo viên; thầy cô', meaningEn: 'teacher' },
  { simplified: '同学', traditional: '同學', pinyin: 'tóng xué', meaningVi: 'bạn học; bạn cùng lớp', meaningEn: 'classmate' },
  { simplified: '校长', traditional: '校長', pinyin: 'xiào zhǎng', meaningVi: 'hiệu trưởng', meaningEn: 'principal' },
  { simplified: '班长', traditional: '班長', pinyin: 'bān zhǎng', meaningVi: 'lớp trưởng', meaningEn: 'class monitor' },
  { simplified: '教室', traditional: '教室', pinyin: 'jiào shì', meaningVi: 'phòng học; lớp học', meaningEn: 'classroom' },
  { simplified: '办公室', traditional: '辦公室', pinyin: 'bàn gōng shì', meaningVi: 'văn phòng', meaningEn: 'office' },
  { simplified: '图书馆', traditional: '圖書館', pinyin: 'tú shū guǎn', meaningVi: 'thư viện', meaningEn: 'library' },
  { simplified: '作业', traditional: '作業', pinyin: 'zuò yè', meaningVi: 'bài tập', meaningEn: 'homework; assignment' },
  { simplified: '考试', traditional: '考試', pinyin: 'kǎo shì', meaningVi: 'bài thi; kỳ thi', meaningEn: 'exam; test' },
  { simplified: '数学', traditional: '數學', pinyin: 'shù xué', meaningVi: 'toán học', meaningEn: 'mathematics' },
  { simplified: '语文', traditional: '語文', pinyin: 'yǔ wén', meaningVi: 'môn tiếng Trung; ngữ văn', meaningEn: 'Chinese language and literature' },
  { simplified: '英文', traditional: '英文', pinyin: 'yīng wén', meaningVi: 'tiếng Anh', meaningEn: 'English language' },
  { simplified: '科学', traditional: '科學', pinyin: 'kē xué', meaningVi: 'khoa học', meaningEn: 'science' },
  { simplified: '历史', traditional: '歷史', pinyin: 'lì shǐ', meaningVi: 'lịch sử', meaningEn: 'history' },
  { simplified: '地理', traditional: '地理', pinyin: 'dì lǐ', meaningVi: 'địa lý', meaningEn: 'geography' },
  { simplified: '上课', traditional: '上課', pinyin: 'shàng kè', meaningVi: 'vào học; lên lớp', meaningEn: 'go to class' },
  { simplified: '下课', traditional: '下課', pinyin: 'xià kè', meaningVi: 'tan học; hết tiết', meaningEn: 'finish class' },
  { simplified: '举手', traditional: '舉手', pinyin: 'jǔ shǒu', meaningVi: 'giơ tay', meaningEn: 'raise a hand' },
  { simplified: '回答', traditional: '回答', pinyin: 'huí dá', meaningVi: 'trả lời; đáp lại', meaningEn: 'reply; answer' },
  { simplified: '听讲', traditional: '聽講', pinyin: 'tīng jiǎng', meaningVi: 'nghe giảng', meaningEn: 'attend a lecture' },
  { simplified: '笔', traditional: '筆', pinyin: 'bǐ', meaningVi: 'bút', meaningEn: 'pen' },
  { simplified: '本子', traditional: '本子', pinyin: 'běn zi', meaningVi: 'vở; quyển sổ', meaningEn: 'notebook' },
  { simplified: '黑板', traditional: '黑板', pinyin: 'hēi bǎn', meaningVi: 'bảng đen', meaningEn: 'blackboard' },
  { simplified: '书包', traditional: '書包', pinyin: 'shū bāo', meaningVi: 'cặp sách; ba lô đi học', meaningEn: 'schoolbag' },
  { simplified: '学校', traditional: '學校', pinyin: 'xué xiào', meaningVi: 'trường học', meaningEn: 'school' },
  { simplified: '课本', traditional: '課本', pinyin: 'kè běn', meaningVi: 'sách giáo khoa', meaningEn: 'textbook' },
  { simplified: '学习', traditional: '學習', pinyin: 'xué xí', meaningVi: 'học; học tập', meaningEn: 'learn; study' },
  { simplified: '课表', traditional: '課表', pinyin: 'kè biǎo', meaningVi: 'thời khóa biểu', meaningEn: 'school timetable' },
]

function buildCuratedItems(
  entries: ReadonlyArray<CuratedSetEntry>,
  script: ScriptSystem,
  sourceId: string,
): PracticeItem[] {
  return entries.map((entry) => {
    const isShared = entry.simplified === entry.traditional
    const text = script === 'traditional' ? entry.traditional : entry.simplified
    return {
      id: isShared
        ? `basic-${entry.simplified}`
        : script === 'traditional'
          ? `trad-${entry.traditional}`
          : `basic-${entry.simplified}`,
      simplified: entry.simplified,
      traditional: entry.traditional,
      pinyin: entry.pinyin,
      hanViet: '',
      meaningVi: entry.meaningVi,
      meaningEn: entry.meaningEn,
      glyphs: Array.from(text),
      isCompound: Array.from(text).length > 1,
      scriptTrack: isShared ? 'shared' : script,
      sourceId,
      strokeCoverage: 'complete',
    }
  })
}

export function buildNumbersSetItems(script: ScriptSystem = 'simplified'): PracticeItem[] {
  return buildCuratedItems(NUMBER_ENTRIES, script, 'quanzi-curated-numbers-v1')
}

export function buildPeopleSetItems(script: ScriptSystem = 'simplified'): PracticeItem[] {
  return buildCuratedItems(PEOPLE_ENTRIES, script, 'quanzi-curated-people-v1')
}

export function buildDailyActivitiesSetItems(script: ScriptSystem = 'simplified'): PracticeItem[] {
  return buildCuratedItems(DAILY_ACTIVITIES_ENTRIES, script, 'quanzi-curated-daily-activities-v1')
}

export function buildPlacesSetItems(script: ScriptSystem = 'simplified'): PracticeItem[] {
  return buildCuratedItems(PLACES_ENTRIES, script, 'quanzi-curated-places-v1')
}

export function buildVerbsSetItems(script: ScriptSystem = 'simplified'): PracticeItem[] {
  return buildCuratedItems(VERB_ENTRIES, script, 'quanzi-curated-verbs-v1')
}

export function buildAdjectivesSetItems(script: ScriptSystem = 'simplified'): PracticeItem[] {
  return buildCuratedItems(ADJECTIVE_ENTRIES, script, 'quanzi-curated-adjectives-v1')
}

export function buildFoodSetItems(script: ScriptSystem = 'simplified'): PracticeItem[] {
  return buildCuratedItems(FOOD_ENTRIES, script, 'quanzi-curated-food-v1')
}

export function buildTimeSetItems(script: ScriptSystem = 'simplified'): PracticeItem[] {
  return buildCuratedItems(TIME_ENTRIES, script, 'quanzi-curated-time-v1')
}

export function buildSchoolTermsSetItems(script: ScriptSystem = 'simplified'): PracticeItem[] {
  return buildCuratedItems(SCHOOL_TERMS_ENTRIES, script, 'quanzi-curated-school-terms-v1')
}

const NUMBERS_ITEMS = buildNumbersSetItems('simplified')

export const NUMBERS_SET: StudySetDefinition = {
  id: 'numbers',
  coverChar: '一',
  titleVi: 'Numbers',
  titleEn: 'Numbers',
  descriptionVi: 'Các số và từ dùng để diễn đạt số lượng, thứ tự và phân số.',
  descriptionEn: 'Numbers and words used to express amounts, order, and fractions.',
  sourceLabel: 'quanzi-curated-numbers-v1',
  items: NUMBERS_ITEMS,
}

const PEOPLE_ITEMS = buildPeopleSetItems('simplified')

export const PEOPLE_SET: StudySetDefinition = {
  id: 'people',
  coverChar: '人',
  titleVi: 'People',
  titleEn: 'People',
  descriptionVi: 'Từ vựng về con người, gia đình và các mối quan hệ.',
  descriptionEn: 'Vocabulary for people, family, and relationships.',
  sourceLabel: 'quanzi-curated-people-v1',
  items: PEOPLE_ITEMS,
}

const DAILY_ACTIVITIES_ITEMS = buildDailyActivitiesSetItems('simplified')
const PLACES_ITEMS = buildPlacesSetItems('simplified')
const VERBS_ITEMS = buildVerbsSetItems('simplified')
const ADJECTIVES_ITEMS = buildAdjectivesSetItems('simplified')
const FOOD_ITEMS = buildFoodSetItems('simplified')
const TIME_ITEMS = buildTimeSetItems('simplified')
const SCHOOL_TERMS_ITEMS = buildSchoolTermsSetItems('simplified')

export const DAILY_ACTIVITIES_SET: StudySetDefinition = {
  id: 'daily-activities',
  coverChar: '上',
  titleVi: 'Daily Activities',
  titleEn: 'Daily Activities',
  descriptionVi: 'Các hoạt động thường ngày.',
  descriptionEn: 'Everyday activities and routines.',
  sourceLabel: 'quanzi-curated-daily-activities-v1',
  items: DAILY_ACTIVITIES_ITEMS,
}

export const PLACES_SET: StudySetDefinition = {
  id: 'places',
  coverChar: '公',
  titleVi: 'Places',
  titleEn: 'Places',
  descriptionVi: 'Từ vựng về địa điểm và nơi chốn.',
  descriptionEn: 'Vocabulary for places and locations.',
  sourceLabel: 'quanzi-curated-places-v1',
  items: PLACES_ITEMS,
}

export const VERBS_SET: StudySetDefinition = {
  id: 'verbs',
  coverChar: '是',
  titleVi: 'Verbs',
  titleEn: 'Verbs',
  descriptionVi: 'Các động từ thông dụng.',
  descriptionEn: 'Common verbs and actions.',
  sourceLabel: 'quanzi-curated-verbs-v1',
  items: VERBS_ITEMS,
}

export const ADJECTIVES_SET: StudySetDefinition = {
  id: 'adjectives',
  coverChar: '小',
  titleVi: 'Adjectives',
  titleEn: 'Adjectives',
  descriptionVi: 'Các tính từ thông dụng.',
  descriptionEn: 'Common adjectives and descriptions.',
  sourceLabel: 'quanzi-curated-adjectives-v1',
  items: ADJECTIVES_ITEMS,
}

export const FOOD_SET: StudySetDefinition = {
  id: 'food',
  coverChar: '饭',
  titleVi: 'Food',
  titleEn: 'Food',
  descriptionVi: 'Món ăn, nguyên liệu và đồ uống.',
  descriptionEn: 'Food, dishes, ingredients, and drinks.',
  sourceLabel: 'quanzi-curated-food-v1',
  items: FOOD_ITEMS,
}

export const TIME_SET: StudySetDefinition = {
  id: 'time',
  coverChar: '时',
  titleVi: 'Time',
  titleEn: 'Time',
  descriptionVi: 'Từ vựng về thời gian, ngày và giờ.',
  descriptionEn: 'Vocabulary for time, dates, and hours.',
  sourceLabel: 'quanzi-curated-time-v1',
  items: TIME_ITEMS,
}

export const SCHOOL_TERMS_SET: StudySetDefinition = {
  id: 'school-terms',
  coverChar: '学',
  titleVi: 'School Terms',
  titleEn: 'School Terms',
  descriptionVi: 'Từ vựng về trường học và lớp học.',
  descriptionEn: 'Vocabulary for school and classroom.',
  sourceLabel: 'quanzi-curated-school-terms-v1',
  items: SCHOOL_TERMS_ITEMS,
}

const CURATED_ITEMS_BY_ID = new Map(
  [
    ...buildNumbersSetItems('simplified'),
    ...buildNumbersSetItems('traditional'),
    ...buildPeopleSetItems('simplified'),
    ...buildPeopleSetItems('traditional'),
    ...buildDailyActivitiesSetItems('simplified'),
    ...buildDailyActivitiesSetItems('traditional'),
    ...buildPlacesSetItems('simplified'),
    ...buildPlacesSetItems('traditional'),
    ...buildVerbsSetItems('simplified'),
    ...buildVerbsSetItems('traditional'),
    ...buildAdjectivesSetItems('simplified'),
    ...buildAdjectivesSetItems('traditional'),
    ...buildFoodSetItems('simplified'),
    ...buildFoodSetItems('traditional'),
    ...buildTimeSetItems('simplified'),
    ...buildTimeSetItems('traditional'),
    ...buildSchoolTermsSetItems('simplified'),
    ...buildSchoolTermsSetItems('traditional'),
    ...KANGXI_RADICAL_SETS.flatMap((set) => [
      ...buildKangxiRadicalItems(set.id, 'simplified'),
      ...buildKangxiRadicalItems(set.id, 'traditional'),
    ]),
    ...buildVisualConfusableItems('simplified'),
    ...buildVisualConfusableItems('traditional'),
  ].map((item) => [item.id, item]),
)

export const STUDY_SETS: StudySetDefinition[] = [
  BASIC_SET,
  NUMBERS_SET,
  PEOPLE_SET,
  DAILY_ACTIVITIES_SET,
  PLACES_SET,
  VERBS_SET,
  ADJECTIVES_SET,
  FOOD_SET,
  TIME_SET,
  SCHOOL_TERMS_SET,
  ...KANGXI_RADICAL_SETS,
  VISUAL_CONFUSABLES_SET,
]

export const LIBRARY_BUILTIN_SETS = STUDY_SETS.filter(
  (set) => set.id !== BASIC_SET.id,
)

export function buildStudySetItems(setId: string, script: ScriptSystem = 'simplified'): PracticeItem[] {
  if (setId === BASIC_SET.id) return buildBasicSetItems(script)
  if (setId === NUMBERS_SET.id) return buildNumbersSetItems(script)
  if (setId === PEOPLE_SET.id) return buildPeopleSetItems(script)
  if (setId === DAILY_ACTIVITIES_SET.id) return buildDailyActivitiesSetItems(script)
  if (setId === PLACES_SET.id) return buildPlacesSetItems(script)
  if (setId === VERBS_SET.id) return buildVerbsSetItems(script)
  if (setId === ADJECTIVES_SET.id) return buildAdjectivesSetItems(script)
  if (setId === FOOD_SET.id) return buildFoodSetItems(script)
  if (setId === TIME_SET.id) return buildTimeSetItems(script)
  if (setId === SCHOOL_TERMS_SET.id) return buildSchoolTermsSetItems(script)
  if (setId.startsWith('kangxi-')) return buildKangxiRadicalItems(setId, script)
  if (setId === VISUAL_CONFUSABLES_SET.id) return buildVisualConfusableItems(script)
  return STUDY_SETS.find((set) => set.id === setId)?.items ?? BASIC_SET.items
}

export function getStudyItemById(
  itemId: string,
  customEntries: ReadonlyArray<CustomEntryRecord> = [],
): PracticeItem | undefined {
  // Check both Simplified & Traditional starter tracks
  for (const entry of STARTER_LEXICON) {
    const simpItem = lexiconToPracticeItem(entry, 'simplified')
    if (simpItem.id === itemId) return simpItem
    const tradItem = lexiconToPracticeItem(entry, 'traditional')
    if (tradItem.id === itemId) return tradItem
  }

  // Legacy M2 QA links
  if (itemId.startsWith('m2-')) {
    return getStudyItemById(`basic-${itemId.slice(3)}`, customEntries)
  }
  if (itemId === 'demo-你好') {
    return getStudyItemById('basic-你好', customEntries)
  }

  const curatedItem = CURATED_ITEMS_BY_ID.get(itemId)
  if (curatedItem) return curatedItem

  // Check cached HSK 2.0 / 3.0 vocabulary entries
  const hskItem = lookupHskItemByCardId(itemId)
  if (hskItem) return hskItem

  // Check custom manual entries created in Custom Sets
  const custom = customEntries.find(
    (c) => c.entryId === itemId || `custom-${c.simplified}` === itemId || `custom-${c.traditional}` === itemId,
  )
  if (custom) {
    const selectedText = itemId === `custom-${custom.traditional}`
      ? custom.traditional
      : custom.simplified
    const selectedGlyphs = Array.from(selectedText)
    const hasAll = selectedGlyphs.every(
        (g) => STARTER_STROKE_GLYPHS.has(g) || isHskGlyphAvailable(g),
      )
    return {
      id: itemId,
      simplified: custom.simplified,
      traditional: custom.traditional,
      pinyin: custom.pinyin,
      hanViet: '',
      meaningVi: custom.meaningVi,
      meaningEn: custom.meaningEn,
      glyphs: selectedGlyphs,
      isCompound: selectedGlyphs.length > 1,
      strokeCoverage: hasAll ? 'complete' : 'none',
    }
  }

  // Deterministic fallback for raw custom-<hanzi> cardIds
  if (itemId.startsWith('custom-')) {
    const text = itemId.slice('custom-'.length)
    const glyphs = Array.from(text)
    const hasAll = glyphs.every(
      (g) => STARTER_STROKE_GLYPHS.has(g) || isHskGlyphAvailable(g),
    )
    return {
      id: itemId,
      simplified: text,
      traditional: text,
      pinyin: '',
      hanViet: '',
      meaningVi: 'Chưa có nghĩa',
      meaningEn: 'No definition yet',
      glyphs,
      isCompound: glyphs.length > 1,
      strokeCoverage: hasAll ? 'complete' : 'none',
    }
  }

  return undefined
}

export function isItemDataAvailable(
  item: PracticeItem,
  knownGlyphs?: ReadonlySet<string>,
): boolean {
  if (item.strokeCoverage === 'complete') return true
  if (item.glyphs.length === 0) return false
  if (knownGlyphs) {
    return item.glyphs.every((g) => knownGlyphs.has(g))
  }
  return item.glyphs.every((g) => STARTER_STROKE_GLYPHS.has(g) || isHskGlyphAvailable(g))
}

export function chunkIntoGroups<T>(items: ReadonlyArray<T>, groupSize: number): T[][] {
  const safeSize = Math.max(5, Math.min(30, Math.round(groupSize)))
  const groups: T[][] = []
  for (let i = 0; i < items.length; i += safeSize) {
    groups.push(items.slice(i, i + safeSize))
  }
  return groups
}

export function buildSessionQueue(args: {
  mode: Exclude<SessionMode, 'demo'>
  setId: string
  learnedItemIds: ReadonlySet<string>
  script?: ScriptSystem
  itemsOverride?: PracticeItem[]
}): string[] {
  const baseItems =
    args.itemsOverride ??
    buildStudySetItems(args.setId, args.script ?? 'simplified')

  const validItems = baseItems.filter((i) => isItemDataAvailable(i))

  if (args.mode === 'tutorial') {
    const one = validItems.find((i) => i.id === 'basic-一')
    return one ? [one.id] : validItems.slice(0, 1).map((i) => i.id)
  }

  if (args.mode === 'learn') {
    return validItems.filter((i) => !args.learnedItemIds.has(i.id)).map((i) => i.id)
  }

  if (args.mode === 'endless') {
    return validItems.filter((i) => args.learnedItemIds.has(i.id)).map((i) => i.id)
  }

  return validItems.map((i) => i.id)
}
