import type { PracticeItem, ScriptSystem } from '../types/domain.types'
import type { StudySetDefinition } from './basicSet'

export type VisualConfusableCategory = 'stroke-shape' | 'phonetic-family' | 'structure-position'

export interface VisualConfusableItem {
  item: PracticeItem
  noteVi: string
  highlightStrokeIndexes: number[]
}

export interface VisualConfusableCluster {
  id: string
  category: VisualConfusableCategory
  titleVi: string
  rootChar?: string
  mnemonicVi: string
  items: VisualConfusableItem[]
}

function item(
  simplified: string,
  traditional: string,
  pinyin: string,
  hanViet: string,
  meaningVi: string,
  noteVi: string,
  highlightStrokeIndexes: number[] = [],
): VisualConfusableItem {
  return {
    item: {
      id: `basic-${simplified}`,
      simplified,
      traditional,
      pinyin,
      hanViet,
      meaningVi,
      meaningEn: meaningVi,
      glyphs: [simplified],
      scriptTrack: simplified === traditional ? 'shared' : 'simplified',
      sourceId: 'visual-confusables-curated-v2',
      strokeCoverage: 'complete',
    },
    noteVi,
    highlightStrokeIndexes,
  }
}

export const VISUAL_CONFUSABLE_CLUSTERS: VisualConfusableCluster[] = [
  // Nhóm 1 · Chữ sinh đôi
  {
    id: 'tu-shi', category: 'stroke-shape', titleVi: 'Thổ và Sĩ',
    mnemonicVi: 'Thổ (土) chân vững, nét đáy dài; Sĩ (士) có nét trên dài như vai áo.',
    items: [
      item('土', '土', 'tǔ', 'Thổ', 'đất', 'Nét ngang dưới dài hơn nét ngang trên.', [2]),
      item('士', '士', 'shì', 'Sĩ', 'kẻ sĩ; học trò', 'Nét ngang trên dài hơn nét ngang dưới.', [0]),
    ],
  },
  {
    id: 'wei-mo', category: 'stroke-shape', titleVi: 'Vị và Mạt',
    mnemonicVi: '未 (vị) “chưa tới” nên nét trên ngắn; 末 (mạt) là ngọn cây nên nét trên dài.',
    items: [
      item('未', '未', 'wèi', 'Vị', 'chưa; chưa tới', 'Nét ngang trên ngắn hơn nét ngang dưới.', [0]),
      item('末', '末', 'mò', 'Mạt', 'ngọn; phần cuối', 'Nét ngang trên dài hơn nét ngang dưới.', [0]),
    ],
  },
  {
    id: 'ji-yi-si', category: 'stroke-shape', titleVi: 'Kỷ, Dĩ và Tị',
    mnemonicVi: '己 mở cửa; 已 hé cửa; 巳 khép kín.',
    items: [
      item('己', '己', 'jǐ', 'Kỷ', 'bản thân', 'Nét cong móc kết thúc thấp, để phần lòng mở.', [2]),
      item('已', '已', 'yǐ', 'Dĩ', 'đã; rồi', 'Nét cong móc nhô lên một phần, lòng chữ hé.', [2]),
      item('巳', '巳', 'sì', 'Tị', 'địa chi Tị; rắn', 'Nét cong móc chạm nét ngang trên, lòng chữ khép.', [2]),
    ],
  },
  {
    id: 'ren-ru-ba', category: 'stroke-shape', titleVi: 'Nhân, Nhập và Bát',
    mnemonicVi: '人 phẩy cao đỡ mác; 入 mác bắt đầu cao hơn; 八 tách hai nét.',
    items: [
      item('人', '人', 'rén', 'Nhân', 'người', 'Nét mác tựa vào thân nét phẩy.', [1]),
      item('入', '入', 'rù', 'Nhập', 'vào', 'Nét mác bắt đầu cao hơn nét phẩy.', [1]),
      item('八', '八', 'bā', 'Bát', 'tám', 'Hai nét tách rời, không chạm nhau.', [0, 1]),
    ],
  },
  {
    id: 'da-tai-quan', category: 'stroke-shape', titleVi: 'Đại, Thái và Khuyển',
    mnemonicVi: '大 dang tay; 太 có chấm dưới chân; 犬 có chấm phía trên bên phải.',
    items: [
      item('大', '大', 'dà', 'Đại', 'to; lớn', 'Không có nét chấm phụ.', []),
      item('太', '太', 'tài', 'Thái', 'quá; rất', 'Thêm một nét chấm ở phía dưới.', [3]),
      item('犬', '犬', 'quǎn', 'Khuyển', 'chó', 'Thêm một nét chấm ở góc trên bên phải.', [3]),
    ],
  },
  {
    id: 'mai-mai', category: 'stroke-shape', titleVi: 'Mãi và Mại',
    mnemonicVi: '买 là mua; 卖 thêm 十 phía trên, nghĩa là bán.',
    items: [
      item('买', '買', 'mǎi', 'Mãi', 'mua', 'Bắt đầu bằng nét ngang gập móc.', [0]),
      item('卖', '賣', 'mài', 'Mại', 'bán', 'Có thêm thành phần 十 ở trên cùng.', [0, 1]),
    ],
  },
  {
    id: 'wu-niao', category: 'stroke-shape', titleVi: 'Ô và Điểu',
    mnemonicVi: '乌 là quạ đen không thấy mắt; 鸟 có chấm mắt.',
    items: [
      item('乌', '烏', 'wū', 'Ô', 'quạ; màu đen', 'Không có nét chấm bên trong.', []),
      item('鸟', '鳥', 'niǎo', 'Điểu', 'chim', 'Có nét chấm ở giữa phần đầu.', [2]),
    ],
  },
  {
    id: 'wu-niu', category: 'stroke-shape', titleVi: 'Ngọ và Ngưu',
    mnemonicVi: '午 là buổi trưa, nét sổ không nhô thành sừng; 牛 có sừng nhô lên.',
    items: [
      item('午', '午', 'wǔ', 'Ngọ', 'buổi trưa; địa chi Ngọ', 'Nét sổ dừng ở nét ngang trên.', [3]),
      item('牛', '牛', 'niú', 'Ngưu', 'trâu; bò', 'Nét sổ xuyên lên trên nét ngang trên.', [3]),
    ],
  },
  {
    id: 'tian-fu', category: 'stroke-shape', titleVi: 'Thiên và Phu',
    mnemonicVi: '天 là trời; 夫 là người đội trời, nét phẩy xuyên lên cao.',
    items: [
      item('天', '天', 'tiān', 'Thiên', 'trời', 'Nét phẩy bắt đầu từ nét ngang thứ hai.', [2]),
      item('夫', '夫', 'fū', 'Phu', 'chồng; người đàn ông', 'Nét phẩy xuyên lên trên nét ngang đầu.', [2]),
    ],
  },
  {
    id: 'ri-yue-mu', category: 'stroke-shape', titleVi: 'Nhật, Viết và Mục',
    mnemonicVi: '日 dáng đứng; 曰 bè ngang; 目 có hai ngăn như con mắt.',
    items: [
      item('日', '日', 'rì', 'Nhật', 'mặt trời; ngày', 'Khung đứng, có một nét ngang ở giữa.', [2]),
      item('曰', '曰', 'yuē', 'Viết', 'nói rằng', 'Khung bè ngang, có một nét ngang ở giữa.', [2]),
      item('目', '目', 'mù', 'Mục', 'mắt', 'Khung đứng, có hai nét ngang ở giữa.', [2, 3]),
    ],
  },
  {
    id: 'bai-bai-zi', category: 'stroke-shape', titleVi: 'Bạch, Bách và Tự',
    mnemonicVi: '白 trắng; 百 thêm nét ngang trên; 自 như chiếc mũi có hai ngăn.',
    items: [
      item('白', '白', 'bái', 'Bạch', 'trắng', 'Nét đầu là phẩy, không có nét ngang phủ trên.', [0]),
      item('百', '百', 'bǎi', 'Bách', 'một trăm', 'Có thêm nét ngang dài phủ trên.', [0]),
      item('自', '自', 'zì', 'Tự', 'tự mình', 'Phần trong có hai nét ngang.', [3, 4]),
    ],
  },
  {
    id: 'zhao-wo', category: 'stroke-shape', titleVi: 'Trảo và Ngã',
    mnemonicVi: '找 có bộ Thủ 扌 bên trái; 我 có nét phẩy ngắn trên đầu.',
    items: [
      item('找', '找', 'zhǎo', 'Trảo', 'tìm kiếm', 'Bên trái là 扌; không có nét phẩy ngắn trên đầu.', [0, 1, 2]),
      item('我', '我', 'wǒ', 'Ngã', 'tôi; mình', 'Có nét phẩy ngắn ở phía trên cùng.', [0]),
    ],
  },
  {
    id: 'hou-hou', category: 'stroke-shape', titleVi: 'Hậu và Hầu',
    mnemonicVi: '候 (chờ) có thêm nét sổ ngắn ở giữa sau bộ Nhân đứng.',
    items: [
      item('候', '候', 'hòu', 'Hậu', 'chờ đợi; thời tiết', 'Có thêm nét sổ ngắn ở giữa.', [2]),
      item('侯', '侯', 'hóu', 'Hầu', 'tước hầu; họ Hầu', 'Không có nét sổ ngắn ở giữa.', []),
    ],
  },
  {
    id: 'bo-ba', category: 'stroke-shape', titleVi: 'Bát và Bạt',
    mnemonicVi: '拨 gảy đàn hoặc gọi điện; 拔 là nhổ, rút lên.',
    items: [
      item('拨', '撥', 'bō', 'Bát', 'gảy; gọi điện', 'Phần bên phải là 发.', [3, 4, 5, 6, 7]),
      item('拔', '拔', 'bá', 'Bạt', 'nhổ; rút lên', 'Phần bên phải là 友 có thêm nét chấm.', [3, 4, 5, 6, 7]),
    ],
  },
  {
    id: 'chong-sui', category: 'stroke-shape', titleVi: 'Sùng và Túy',
    mnemonicVi: '崇 đặt 山 phía trên; 祟 đặt 出 phía trên.',
    items: [
      item('崇', '崇', 'chóng', 'Sùng', 'tôn sùng; cao', 'Phần trên là bộ Sơn 山.', [0, 1, 2]),
      item('祟', '祟', 'suì', 'Túy', 'ma quỷ ám; gây họa', 'Phần trên là chữ Xuất 出.', [0, 1, 2, 3, 4]),
    ],
  },
  // Nhóm 2 · Họ chữ
  {
    id: 'qing-family', category: 'phonetic-family', titleVi: 'Họ chữ Thanh 青', rootChar: '青',
    mnemonicVi: 'Cùng có phần 青; bộ thủ bên trái giúp nhận ra trường nghĩa.',
    items: [
      item('清', '清', 'qīng', 'Thanh', 'trong; sạch', '氵 là bộ Thủy, gợi nghĩa liên quan đến nước.', [0, 1, 2]),
      item('晴', '晴', 'qíng', 'Tình', 'trời quang; nắng', '日 là bộ Nhật, gợi nghĩa liên quan đến mặt trời.', [0, 1, 2, 3]),
      item('请', '請', 'qǐng', 'Thỉnh', 'mời; xin', '讠 là bộ Ngôn, gợi nghĩa liên quan đến lời nói.', [0, 1]),
      item('情', '情', 'qíng', 'Tình', 'tình cảm', '忄 là bộ Tâm, gợi nghĩa liên quan đến cảm xúc.', [0, 1, 2]),
      item('睛', '睛', 'jīng', 'Tinh', 'con ngươi', '目 là bộ Mục, gợi nghĩa liên quan đến mắt.', [0, 1, 2, 3, 4]),
    ],
  },
  {
    id: 'bao-family', category: 'phonetic-family', titleVi: 'Họ chữ Bao 包', rootChar: '包',
    mnemonicVi: 'Cùng có phần 包 ở bên phải; bộ thủ bên trái gợi nghĩa.',
    items: [
      item('抱', '抱', 'bào', 'Bão', 'ôm', '扌 là bộ Thủ, gợi động tác tay.', [0, 1, 2]),
      item('饱', '飽', 'bǎo', 'Bão', 'no', '饣 là bộ Thực, gợi ăn uống.', [0, 1, 2]),
      item('跑', '跑', 'pǎo', 'Bào', 'chạy', '⻊ là bộ Túc, gợi chân và di chuyển.', [0, 1, 2, 3, 4, 5, 6]),
      item('泡', '泡', 'pào', 'Phao', 'ngâm; bọt nước', '氵 là bộ Thủy, gợi nghĩa liên quan đến nước.', [0, 1, 2]),
      item('炮', '炮', 'pào', 'Pháo', 'pháo; đốt', '火 là bộ Hỏa, gợi nghĩa liên quan đến lửa.', [0, 1, 2, 3]),
    ],
  },
  {
    id: 'ma-family', category: 'phonetic-family', titleVi: 'Họ chữ Mã 马', rootChar: '马',
    mnemonicVi: 'Cùng có phần 马; bộ thủ giúp phân biệt mẹ, lời hỏi, mắng và mã số.',
    items: [
      item('妈', '媽', 'mā', 'Ma', 'mẹ', '女 là bộ Nữ, gợi nghĩa liên quan đến nữ giới.', [0, 1, 2]),
      item('吗', '嗎', 'ma', 'Ma', 'trợ từ nghi vấn', '口 là bộ Khẩu, gợi nghĩa liên quan đến lời nói.', [0, 1, 2]),
      item('骂', '罵', 'mà', 'Mạ', 'mắng', 'Hai 口 ở trên gợi hành động dùng lời mắng.', [0, 1, 2, 3, 4, 5]),
      item('码', '碼', 'mǎ', 'Mã', 'mã số; viên đá', '石 là bộ Thạch, gợi nghĩa liên quan đến đá.', [0, 1, 2, 3, 4]),
    ],
  },
  {
    id: 'zhu-family', category: 'phonetic-family', titleVi: 'Họ chữ Chủ 主', rootChar: '主',
    mnemonicVi: 'Cùng đọc zhù; bộ thủ bên trái giúp phân biệt nghĩa.',
    items: [
      item('住', '住', 'zhù', 'Trú', 'ở; cư trú', '亻 là bộ Nhân, gợi người.', [0, 1]),
      item('注', '注', 'zhù', 'Chú', 'rót; chú ý', '氵 là bộ Thủy, gợi nghĩa liên quan đến nước.', [0, 1, 2]),
      item('柱', '柱', 'zhù', 'Trụ', 'cột nhà', '木 là bộ Mộc, gợi cây hoặc gỗ.', [0, 1, 2, 3]),
      item('驻', '駐', 'zhù', 'Trú', 'đóng quân; dừng lại', '马 là bộ Mã, gợi nghĩa liên quan đến ngựa.', [0, 1, 2]),
    ],
  },
  {
    id: 'ba-family', category: 'phonetic-family', titleVi: 'Họ chữ Ba 巴', rootChar: '巴',
    mnemonicVi: 'Cùng có phần 巴; bộ thủ giúp nhận ra tay cầm, người cha, lời nói và cơ thể.',
    items: [
      item('把', '把', 'bǎ', 'Bả', 'cầm; nắm; lượng từ', '扌 là bộ Thủ, gợi động tác tay.', [0, 1, 2]),
      item('爸', '爸', 'bà', 'Ba', 'bố; cha', '父 ở trên gợi nghĩa người cha.', [0, 1, 2, 3]),
      item('吧', '吧', 'ba', 'Ba', 'trợ từ ngữ khí', '口 là bộ Khẩu, gợi lời nói.', [0, 1, 2]),
      item('肥', '肥', 'féi', 'Phì', 'béo; mỡ', '月 là bộ Nhục trong chữ này, gợi cơ thể và thịt.', [0, 1, 2, 3]),
    ],
  },
  {
    id: 'xiao-family', category: 'phonetic-family', titleVi: 'Họ chữ Tiêu 肖', rootChar: '肖',
    mnemonicVi: 'Cùng có phần 肖; bộ thủ bên trái gợi nước, tâm trạng, lúa hoặc lời nói.',
    items: [
      item('消', '消', 'xiāo', 'Tiêu', 'tan; tiêu biến', '氵 là bộ Thủy, gợi nghĩa liên quan đến nước.', [0, 1, 2]),
      item('悄', '悄', 'qiāo', 'Tiễu', 'lặng lẽ; yên ắng', '忄 là bộ Tâm, gợi trạng thái tâm lý.', [0, 1, 2]),
      item('稍', '稍', 'shāo', 'Sảo', 'hơi; một chút', '禾 là bộ Hòa, gợi liên hệ với lúa và ngũ cốc.', [0, 1, 2, 3, 4]),
      item('哨', '哨', 'shào', 'Tiếu', 'còi; trạm gác', '口 là bộ Khẩu, gợi tiếng gọi.', [0, 1, 2]),
    ],
  },
  // Nhóm 3 · Đảo vị trí nét hoặc cấu trúc
  {
    id: 'pei-bu', category: 'structure-position', titleVi: 'Bồi và Bộ',
    mnemonicVi: '陪 có 阝 bên trái; 部 có 邑/阝 bên phải.',
    items: [
      item('陪', '陪', 'péi', 'Bồi', 'đi cùng; tiếp', '阝 nằm bên trái; phần 咅 ở bên phải.', [0, 1]),
      item('部', '部', 'bù', 'Bộ', 'bộ phận; đơn vị', '邑/阝 nằm bên phải; phần 咅 ở bên trái.', [8, 9]),
    ],
  },
  {
    id: 'feng-family', category: 'structure-position', titleVi: 'Phong và Phong',
    mnemonicVi: 'Cùng đọc fēng; 山 gợi núi, 虫 gợi côn trùng.',
    items: [
      item('峰', '峰', 'fēng', 'Phong', 'đỉnh núi', '山 nằm bên trái, gợi nghĩa liên quan đến núi.', [0, 1, 2]),
      item('蜂', '蜂', 'fēng', 'Phong', 'con ong', '虫 nằm bên trái, gợi nghĩa liên quan đến côn trùng.', [0, 1, 2, 3, 4, 5]),
    ],
  },
  {
    id: 'xiu-ti', category: 'structure-position', titleVi: 'Hưu và Thể',
    mnemonicVi: '休 là người tựa cây 木 để nghỉ; 体 có thêm nét ngang dưới thành 本.',
    items: [
      item('休', '休', 'xiū', 'Hưu', 'nghỉ ngơi', 'Bên phải là 木, không có nét ngang đáy.', []),
      item('体', '體', 'tǐ', 'Thể', 'cơ thể', 'Bên phải là 本, có thêm nét ngang ngắn ở dưới.', [6]),
    ],
  },
  {
    id: 'sa-jiu', category: 'structure-position', titleVi: 'Sái và Tửu',
    mnemonicVi: '洒 có 氵 và 西; 酒 có 氵 và 酉 với nét ngang đáy.',
    items: [
      item('洒', '灑', 'sǎ', 'Sái', 'vẩy; rắc', 'Bên phải là 西, không có nét ngang trong đáy.', []),
      item('酒', '酒', 'jiǔ', 'Tửu', 'rượu', 'Bộ 酉 có thêm nét ngang ở đáy.', [8]),
    ],
  },
]

export const VISUAL_CONFUSABLES_SET: StudySetDefinition = {
  id: 'visual-confusables',
  coverChar: '辨',
  titleVi: 'Chống nhầm lẫn',
  titleEn: 'Visual Confusables',
  descriptionVi: '25 cụm phân biệt chữ gần giống, họ chữ và cấu trúc dễ đảo.',
  descriptionEn: '25 clusters for comparing similar shapes, phonetic families, and structures.',
  sourceLabel: 'quanzi-curated-visual-confusables-v2',
  items: [...new Map(VISUAL_CONFUSABLE_CLUSTERS.flatMap((cluster) => cluster.items).map(({ item: entry }) => [entry.id, entry])).values()],
}

export function findVisualConfusableCluster(clusterId: string): VisualConfusableCluster | undefined {
  return VISUAL_CONFUSABLE_CLUSTERS.find((cluster) => cluster.id === clusterId)
}

export function findVisualConfusableItem(itemId: string, clusterId: string): VisualConfusableItem | undefined {
  return findVisualConfusableCluster(clusterId)?.items.find(({ item: entry }) =>
    entry.id === itemId || `trad-${entry.traditional}` === itemId,
  )
}

export function buildVisualConfusableItems(script: ScriptSystem): PracticeItem[] {
  return VISUAL_CONFUSABLES_SET.items.map((entry) => ({
    ...entry,
    id: entry.simplified === entry.traditional || script === 'simplified'
      ? `basic-${entry.simplified}`
      : `trad-${entry.traditional}`,
    glyphs: [script === 'traditional' ? entry.traditional : entry.simplified],
    scriptTrack: entry.simplified === entry.traditional ? 'shared' : script,
  }))
}

function itemIdForScript(entry: PracticeItem, script: ScriptSystem): string {
  return entry.simplified === entry.traditional || script === 'simplified'
    ? `basic-${entry.simplified}`
    : `trad-${entry.traditional}`
}

export function buildVisualConfusableQueue(
  clusterId: string,
  script: ScriptSystem = 'simplified',
  random = Math.random,
): string[] {
  const cluster = findVisualConfusableCluster(clusterId)
  if (!cluster) return []
  const queue = cluster.items.flatMap(({ item: entry }) => {
    const id = itemIdForScript(entry, script)
    return [id, id]
  })
  for (let index = queue.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1))
    ;[queue[index], queue[other]] = [queue[other], queue[index]]
  }
  for (let index = 1; index < queue.length; index += 1) {
    if (queue[index] === queue[index - 1]) {
      const swapIndex = queue.findIndex((id, candidate) => candidate > index && id !== queue[index - 1])
      if (swapIndex >= 0) [queue[index], queue[swapIndex]] = [queue[swapIndex], queue[index]]
    }
  }
  return queue
}
