export interface Ingredient {
  name: string
  emoji: string
}

export interface IngredientCategory {
  key: string
  name: string
  emoji: string
  items: Ingredient[]
}

/** 预置常用食材分类，每个分类与每种食材均带 emoji */
export const ingredientCategories: IngredientCategory[] = [
  {
    key: 'veg',
    name: '蔬菜',
    emoji: '🥕',
    items: [
      { name: '番茄', emoji: '🍅' },
      { name: '黄瓜', emoji: '🥒' },
      { name: '土豆', emoji: '🥔' },
      { name: '胡萝卜', emoji: '🥕' },
      { name: '青椒', emoji: '🫑' },
      { name: '洋葱', emoji: '🧅' },
      { name: '西兰花', emoji: '🥦' },
      { name: '菠菜', emoji: '🥬' }
    ]
  },
  {
    key: 'protein',
    name: '蛋白质',
    emoji: '🥩',
    items: [
      { name: '鸡蛋', emoji: '🥚' },
      { name: '鸡胸肉', emoji: '🍗' },
      { name: '牛肉', emoji: '🥩' },
      { name: '猪肉', emoji: '🥓' },
      { name: '虾仁', emoji: '🦐' },
      { name: '豆腐', emoji: '🧈' },
      { name: '鸡腿', emoji: '🍗' }
    ]
  },
  {
    key: 'starch',
    name: '主食',
    emoji: '🍚',
    items: [
      { name: '米饭', emoji: '🍚' },
      { name: '面条', emoji: '🍜' },
      { name: '馒头', emoji: '🍞' },
      { name: '红薯', emoji: '🍠' },
      { name: '玉米', emoji: '🌽' }
    ]
  },
  {
    key: 'seasoning',
    name: '调味料',
    emoji: '🧂',
    items: [
      { name: '大蒜', emoji: '🧄' },
      { name: '生姜', emoji: '🫚' },
      { name: '葱', emoji: '🌿' },
      { name: '酱油', emoji: '🍶' },
      { name: '蚝油', emoji: '🦪' },
      { name: '醋', emoji: '🍶' },
      { name: '料酒', emoji: '🍶' },
      { name: '辣椒', emoji: '🌶️' }
    ]
  }
]

/** 食材名称 -> emoji 映射，便于小冰箱与手动输入查找 */
const emojiMap: Record<string, string> = {}
for (const cat of ingredientCategories) {
  for (const item of cat.items) {
    emojiMap[item.name] = item.emoji
  }
}

/** 根据食材名获取 emoji，未知食材返回默认 emoji */
export function getIngredientEmoji(name: string): string {
  return emojiMap[name] ?? '🍽️'
}
