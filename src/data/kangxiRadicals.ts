import type { PracticeItem, ScriptSystem } from '../types/domain.types'

/**
 * Kangxi's 214 radicals, grouped into compact learning sets.
 * Han-Viet labels follow the open Unicode Unihan based reference noted below.
 */
const RADICAL_ROWS = `
一|nhất|one|1
丨|cổn|line|1
丶|chủ|dot|1
丿|phiệt|slash|1
乙|ất|second|1
亅|quyết|hook|1
二|nhị|two|2
亠|đầu|lid|2
人|nhân|person|2
儿|nhân đi|legs|2
入|nhập|enter|2
八|bát|eight|2
冂|quynh|down box|2
冖|mịch|cover|2
冫|băng|ice|2
几|kỷ|table|2
凵|khảm|open box|2
刀|đao|knife|2
力|lực|power|2
勹|bao|wrap|2
匕|chuỷ|ladle|2
匚|phương|right open box|2
匸|hệ|hiding enclosure|2
十|thập|ten|2
卜|bốc|divination|2
卩|tiết|seal|2
厂|hán|cliff|2
厶|tư|private|2
又|hựu|again|2
口|khẩu|mouth|3
囗|vi|enclosure|3
土|thổ|earth|3
士|sĩ|scholar|3
夂|truy|go|3
夊|tuy|go slowly|3
夕|tịch|evening|3
大|đại|big|3
女|nữ|woman|3
子|tử|child|3
宀|miên|roof|3
寸|thốn|inch|3
小|tiểu|small|3
尢|uông|lame|3
尸|thi|corpse|3
屮|triệt|sprout|3
山|sơn|mountain|3
巛|xuyên|river|3
工|công|work|3
己|kỷ|self|3
巾|cân|cloth|3
干|can|dry|3
幺|yêu|tiny|3
广|nghiễm|house|3
廴|dẫn|long stride|3
廾|củng|two hands|3
弋|dặc|ceremony|3
弓|cung|bow|3
彐|kệ|snout|3
彡|sam|bristle|3
彳|xích|step|3
心|tâm|heart|4
戈|qua|spear|4
戶|hộ|door|4
手|thủ|hand|4
支|chi|branch|4
攴|phộc|tap|4
文|văn|script|4
斗|đẩu|measure|4
斤|cân|axe|4
方|phương|square|4
无|vô|without|4
日|nhật|sun|4
曰|viết|say|4
月|nguyệt|moon|4
木|mộc|tree|4
欠|khiếm|lack|4
止|chỉ|stop|4
歹|đãi|bad|4
殳|thù|weapon|4
毋|vô|do not|4
比|tỷ|compare|4
毛|mao|fur|4
氏|thị|clan|4
气|khí|steam|4
水|thuỷ|water|4
火|hoả|fire|4
爪|trảo|claw|4
父|phụ|father|4
爻|hào|trigrams|4
爿|tường|split wood|4
片|phiến|slice|4
牙|nha|fang|4
牛|ngưu|ox|4
犬|khuyển|dog|4
玄|huyền|dark|5
玉|ngọc|jade|5
瓜|qua|melon|5
瓦|ngõa|tile|5
甘|cam|sweet|5
生|sinh|life|5
用|dụng|use|5
田|điền|field|5
疋|sơ|bolt of cloth|5
疒|nạch|illness|5
癶|bát|footsteps|5
白|bạch|white|5
皮|bì|skin|5
皿|mãnh|dish|5
目|mục|eye|5
矛|mâu|spear|5
矢|thỉ|arrow|5
石|thạch|stone|5
示|thị|altar|5
禸|nhựu|track|5
禾|hoà|grain|5
穴|huyệt|cave|5
立|lập|stand|5
竹|trúc|bamboo|6
米|mễ|rice|6
糸|mịch|silk|6
缶|phẫu|jar|6
网|võng|net|6
羊|dương|sheep|6
羽|vũ|feather|6
老|lão|old|6
而|nhi|and|6
耒|lỗi|plow|6
耳|nhĩ|ear|6
聿|duật|brush|6
肉|nhục|meat|6
臣|thần|minister|6
自|tự|self|6
至|chí|arrive|6
臼|cữu|mortar|6
舌|thiệt|tongue|6
舛|suyễn|opposite|6
舟|chu|boat|6
艮|cấn|stopping|6
色|sắc|color|6
艸|thảo|grass|6
虍|hô|tiger|6
虫|trùng|insect|6
血|huyết|blood|6
行|hành|go|6
衣|y|clothes|6
襾|á|cover|6
見|kiến|see|7
角|giác|horn|7
言|ngôn|speech|7
谷|cốc|valley|7
豆|đậu|bean|7
豕|thỉ|pig|7
豸|trãi|badger|7
貝|bối|shell|7
赤|xích|red|7
走|tẩu|run|7
足|túc|foot|7
身|thân|body|7
車|xa|cart|7
辛|tân|bitter|7
辰|thần|time|7
辵|sước|walk|7
邑|ấp|city|7
酉|dậu|wine|7
釆|biện|distinguish|7
里|lý|village|7
金|kim|metal|8
長|trường|long|8
門|môn|gate|8
阜|phụ|mound|8
隶|đãi|slave|8
隹|chuy|short-tailed bird|8
雨|vũ|rain|8
靑|thanh|blue-green|8
非|phi|wrong|8
面|diện|face|9
革|cách|leather|9
韋|vi|tanned leather|9
韭|cửu|leek|9
音|âm|sound|9
頁|hiệt|page|9
風|phong|wind|9
飛|phi|fly|9
食|thực|eat|9
首|thủ|head|9
香|hương|fragrant|9
馬|mã|horse|10
骨|cốt|bone|10
高|cao|tall|10
髟|bưu|hair|10
鬥|đấu|fight|10
鬯|sưởng|sacrificial wine|10
鬲|cách|cauldron|10
鬼|quỷ|ghost|10
魚|ngư|fish|11
鳥|điểu|bird|11
鹵|lỗ|salt|11
鹿|lộc|deer|11
麥|mạch|wheat|11
麻|ma|hemp|11
黃|hoàng|yellow|12
黍|thử|millet|12
黑|hắc|black|12
黹|chỉ|embroidery|12
黽|mãnh|frog|13
鼎|đỉnh|tripod|13
鼓|cổ|drum|13
鼠|thử|rat|13
鼻|tỵ|nose|14
齊|tề|even|14
齒|xỉ|tooth|15
龍|long|dragon|16
龜|quy|turtle|16
龠|dược|flute|17
`.trim()

const TRADITIONAL_TO_SIMPLIFIED: Readonly<Record<string, string>> = {
戶: '户', 見: '见', 貝: '贝', 車: '车', 辵: '辶', 邑: '阝', 金: '钅', 長: '长',
門: '门', 阜: '阝', 靑: '青', 韋: '韦', 頁: '页', 風: '风', 飛: '飞', 食: '饣',
馬: '马', 魚: '鱼', 鳥: '鸟', 鹵: '卤', 麥: '麦', 黃: '黄', 黽: '黾', 齊: '齐',
齒: '齿', 龍: '龙', 龜: '龟', 糸: '纟', 艸: '艹', 言: '讠',
}

const VARIANT_FORMS: Readonly<Record<string, string>> = {
  人: '亻', 刀: '刂', 心: '忄', 手: '扌', 水: '氵', 火: '灬', 犬: '犭',
  玉: '王', 示: '礻', 糸: '纟', 肉: '月', 艸: '艹', 衣: '衤', 言: '讠',
  金: '钅', 邑: '阝（bên phải）', 阜: '阝（bên trái）', 辵: '辶', 食: '饣',
  見: '见', 貝: '贝', 車: '车', 門: '门', 馬: '马', 魚: '鱼', 鳥: '鸟',
}

const RADICALS = RADICAL_ROWS.split('\n').map((row) => {
  const [traditional, hanViet, meaningEn, strokeCount] = row.split('|')
  const simplified = TRADITIONAL_TO_SIMPLIFIED[traditional] ?? traditional
  return {
    traditional,
    simplified,
    hanViet,
    meaningEn,
    strokeCount: Number(strokeCount),
    variants: VARIANT_FORMS[traditional] ? [VARIANT_FORMS[traditional]] : [],
  }
})

const CATEGORY_RANGES = [
  { id: '1-2', min: 1, max: 2, title: 'Bộ thủ 1–2 nét' },
  { id: '3', min: 3, max: 3, title: 'Bộ thủ 3 nét' },
  { id: '4', min: 4, max: 4, title: 'Bộ thủ 4 nét' },
  { id: '5-6', min: 5, max: 6, title: 'Bộ thủ 5–6 nét' },
  { id: '7-17', min: 7, max: 17, title: 'Bộ thủ 7–17 nét' },
] as const

function radicalItems(rangeId: string, script: ScriptSystem): PracticeItem[] {
  const range = CATEGORY_RANGES.find((candidate) => candidate.id === rangeId)
  if (!range) return []

  return RADICALS.filter((radical) => radical.strokeCount >= range.min && radical.strokeCount <= range.max)
    .map((radical, index) => {
      const selected = script === 'traditional' ? radical.traditional : radical.simplified
      const id = `kangxi-${radical.traditional}`
      const variants = radical.variants.length ? ` Dạng ghép thường gặp: ${radical.variants.join(', ')}.` : ''
      return {
        id,
        simplified: radical.simplified,
        traditional: radical.traditional,
        pinyin: '',
        hanViet: radical.hanViet,
        meaningVi: `Bộ ${radical.hanViet}; ${radical.meaningEn}.${variants}`,
        meaningEn: `Kangxi radical ${index + 1}: ${radical.meaningEn}.${variants}`,
        glyphs: [selected],
        focusTagVi: `${radical.strokeCount} nét${variants ? ` · ${variants.trim()}` : ''}`,
        scriptTrack: 'shared',
        sourceId: 'kangxi-radicals-unihan-v1',
        strokeCoverage: 'complete',
      }
    })
}

export const KANGXI_RADICAL_SETS = CATEGORY_RANGES.map((range) => {
  const items = radicalItems(range.id, 'simplified')
  return {
    id: `kangxi-${range.id}`,
    coverChar: items[0]?.simplified ?? '部',
    titleVi: range.title,
    titleEn: range.title,
    descriptionVi: `214 bộ thủ Khang Hy, nhóm theo số nét (${items.length} bộ).`,
    descriptionEn: `Kangxi radicals grouped by stroke count (${items.length} radicals).`,
    sourceLabel: 'Unicode Unihan kRSUnicode; Hán-Việt reference: Wiki Ngôn Ngữ (CC BY-SA 4.0).',
    items,
  }
})

export function buildKangxiRadicalItems(setId: string, script: ScriptSystem): PracticeItem[] {
  const rangeId = setId.replace(/^kangxi-/, '')
  return radicalItems(rangeId, script)
}
