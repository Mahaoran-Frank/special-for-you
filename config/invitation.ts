export type InvitationOption = {
  name: string;
  icon: string;
  description?: string;
};

/**
 * 修改这个文件，就能完成大部分个性化设置。
 * 图片请替换 public/character.webp 与 public/og.png（public/character.png 保留为源图）。
 */
export const invitationConfig = {
  site: {
    title: "给特别的你",
    description: "有件事想认真，但又不想太严肃地问你。",
    language: "zh-CN",
    characterImage: "/character.webp",
    // 留空时，成功页不会显示“去看看我的主页”按钮。
    profileUrl: "",
  },
  opening: {
    eyebrow: "A LITTLE NOTE FOR YOU",
    title: "给特别的你",
    lead: "有件事想认真，\n但又不想太严肃地问你。",
    supporting: "最近发现，有些事情好像更适合和你一起做。",
    nervousNote: "此人已紧张到做了一个网页。",
    openButton: "看看是什么",
    deferButton: "现在不太方便",
  },
  deferred: {
    eyebrow: "TAKE YOUR TIME",
    title: "没关系。",
    body: "等你觉得合适的时候，\n再慢慢看也可以。",
    note: "这个邀请不会过期。",
    returnButton: "我后悔了",
  },
  invitation: {
    eyebrow: "A SMALL INVITATION",
    titleBeforeAccent: "所以，我想发出一个",
    titleAccent: "小小的邀请。",
    body: "如果你愿意的话，\n我们可以找个时间见一面。",
    button: "先看看安排",
  },
  schedule: {
    title: "那你什么时候比较有空？",
    note: "选一个明天或之后的日期，或者直接告诉我，都可以。",
    dateLabel: "大概日期",
    freeTextLabel: "或者直接告诉我",
    freeTextPlaceholder: "比如：下周都可以",
  },
  food: {
    title: "那我们吃点什么？",
    note: "可以多选，也可以不选，交给你决定。",
    otherPlaceholder: "写下你突然想吃的东西",
    otherOptionName: "其他",
    options: [
      { name: "火锅", icon: "♨", description: "适合慢慢吃，也适合慢慢聊天。" },
      { name: "烤肉", icon: "◒", description: "热气腾腾，心情也会跟着变好。" },
      { name: "日料", icon: "◐", description: "安静一点，把话慢慢说完。" },
      { name: "咖啡和甜品", icon: "☕", description: "不用赶时间，坐很久也没关系。" },
      { name: "你来安排", icon: "✦", description: "把一点点决定权，放心交给我。" },
      { name: "其他", icon: "+", description: "也许你刚好有一个想去的地方。" },
    ] satisfies InvitationOption[],
  },
  activity: {
    title: "吃完以后，想做点什么？",
    note: "可以多选，也可以不选。最多选三个。",
    maxSelections: 3,
    otherPlaceholder: "你也可以提出一个更有意思的计划",
    otherOptionName: "其他",
    options: [
      { name: "散步聊天", icon: "↝" },
      { name: "看电影", icon: "▶" },
      { name: "逛一逛", icon: "⌁" },
      { name: "拍照", icon: "◎" },
      { name: "找个地方坐着聊天", icon: "◡" },
      { name: "其他", icon: "+" },
    ] satisfies InvitationOption[],
  },
  message: {
    title: "还有什么想告诉我的吗？",
    note: "不写也没关系。\n有想法的话，可以偷偷留在这里。",
    placeholder: "比如不想去太远、想早点回去，或者突然想到的其他安排……",
    maxLength: 200,
  },
  confirmation: {
    title: "那我们暂时这样约定？",
    note: "这里只是一个初步计划，之后都可以再商量。",
    submitButton: "确定",
  },
  success: {
    eyebrow: "DELIVERED WITH CARE",
    title: "收到啦。",
    body: "接下来的事情，\n就交给我来认真安排。",
    note: "具体安排我会再来找你确认。",
    profileButton: "去看看我的主页",
  },
  behavior: {
    runawayAttempts: 3,
  },
} as const;
