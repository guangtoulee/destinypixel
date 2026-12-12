/** Keep the original five in the compact home switcher. */
export const featuredArchetypeMotion = [
  { pillar: "癸卯", slug: "gui_mao", name: {en:"Dew Rabbit",zh:"晨露玉兔",ru:"Кролик росы"}, landscape: false },
  { pillar: "癸丑", slug: "gui_chou", name: {en:"Still Lake Ox",zh:"星河灵牛",ru:"Бык тихого озера"}, landscape: false },
  { pillar: "戊申", slug: "wu_shen", name: {en:"Lava Ape",zh:"熔岩神猿",ru:"Лавовая обезьяна"}, landscape: false },
  { pillar: "庚戌", slug: "geng_xu", name: {en:"Fortress Dog",zh:"银甲战犬",ru:"Страж крепости"}, landscape: false },
  { pillar: "辛酉", slug: "xin_you", name: {en:"Blade Rooster",zh:"铸剑神凰",ru:"Стальной феникс"}, landscape: true },
] as const;

/** Include a new portrait only after its loop and poster have been checked. */
export const archetypeMotion = [
  ...featuredArchetypeMotion,
  { pillar: "甲子", slug: "jia_zi", landscape: false },
  { pillar: "乙丑", slug: "yi_chou", landscape: false },
  { pillar: "丙寅", slug: "bing_yin", landscape: false },
  { pillar: "丁卯", slug: "ding_mao", landscape: false },
  { pillar: "戊辰", slug: "wu_chen", landscape: false },
  { pillar: "己巳", slug: "ji_si", landscape: false },
  { pillar: "庚午", slug: "geng_wu", landscape: false },
  { pillar: "辛未", slug: "xin_wei", landscape: false },
  { pillar: "壬申", slug: "ren_shen", landscape: false },
  { pillar: "癸酉", slug: "gui_you", landscape: false },
  { pillar: "甲戌", slug: "jia_xu", landscape: false },
  { pillar: "乙亥", slug: "yi_hai", landscape: false },
  { pillar: "丙子", slug: "bing_zi", landscape: false },
  { pillar: "丁丑", slug: "ding_chou", landscape: false },
  { pillar: "戊寅", slug: "wu_yin", landscape: false },
] as const;
export function archetypeVideoPath(slug:string) { return `/archetypes/motion/${slug}.mp4`; }
export function archetypePosterPath(slug:string) { return `/archetypes/motion/${slug}-poster.jpg`; }
