// 写死的测试数据，模拟舆情概览 / 平台分布 / 告警 / 风险客户
// 后续可以用真实接口返回的数据替换。

const platformOptions = [
  { id: "douyin", name: "抖音" },
  { id: "rednote", name: "小红书" },
  { id: "kuaishou", name: "快手" },
  { id: "weibo", name: "微博" },
  { id: "shipinhao", name: "视频号" }
];

// 仪表盘总体概况
const overview = {
  totalMentions: 1320,
  riskMentions: 280,
  safeMentions: 1040,
  pendingAlerts: 32,
  riskCustomers: 6,
  lastUpdated: "2025-12-01 10:00"
};

// 各平台概要
const platformSummary = [
  {
    id: "douyin",
    name: "抖音",
    totalMentions: 520,
    riskMentions: 72,
    safeMentions: 448,
    riskLevelKey: "high",
    riskLabel: "高风险",
    positiveRatio: 0.62,
    desc: "短视频曝光量高，退款 / 投诉类舆情需要重点关注。"
  },
  {
    id: "rednote",
    name: "小红书",
    totalMentions: 360,
    riskMentions: 52,
    safeMentions: 308,
    riskLevelKey: "medium",
    riskLabel: "中风险",
    positiveRatio: 0.71,
    desc: "种草内容较多，偶有排队、物流等体验类吐槽。"
  },
  {
    id: "kuaishou",
    name: "快手",
    totalMentions: 170,
    riskMentions: 19,
    safeMentions: 151,
    riskLevelKey: "low",
    riskLabel: "低风险",
    positiveRatio: 0.75,
    desc: "整体较稳定，以直播场景咨询为主。"
  },
  {
    id: "weibo",
    name: "微博",
    totalMentions: 190,
    riskMentions: 34,
    safeMentions: 156,
    riskLevelKey: "high",
    riskLabel: "高风险",
    positiveRatio: 0.55,
    desc: "热点话题型舆情集中，品牌声誉相关风险需关注。"
  },
  {
    id: "shipinhao",
    name: "视频号",
    totalMentions: 80,
    riskMentions: 9,
    safeMentions: 71,
    riskLevelKey: "low",
    riskLabel: "低风险",
    positiveRatio: 0.78,
    desc: "与公众号联动效果好，暂无明显集中负面。"
  }
];

// 告警列表
const alerts = [
  {
    id: "A001",
    platformId: "douyin",
    platformName: "抖音",
    riskLevel: "高",
    sentiment: "负面",
    keyword: "差评/退款",
    summary: "到店体验与线上宣传不符，用户要求全额退款并在评论区多次@官方。",
    time: "2025-12-01 09:42",
    customerName: "小陈想退货",
    status: "待处理"
  },
  {
    id: "A002",
    platformId: "rednote",
    platformName: "小红书",
    riskLevel: "中",
    sentiment: "负面",
    keyword: "排队/等位",
    summary: "笔记吐槽排队时间过长，但对产品本身评价尚可。",
    time: "2025-12-01 09:18",
    customerName: "慢半拍的奇奇",
    status: "待处理"
  },
  {
    id: "A003",
    platformId: "weibo",
    platformName: "微博",
    riskLevel: "高",
    sentiment: "负面",
    keyword: "维权/投诉",
    summary: "微博用户连续三天@品牌账号未收到回复，考虑发长文维权。",
    time: "2025-12-01 08:52",
    customerName: "认真维权的R",
    status: "处理中"
  },
  {
    id: "A004",
    platformId: "shipinhao",
    platformName: "视频号",
    riskLevel: "低",
    sentiment: "中性",
    keyword: "咨询/下单",
    summary: "用户咨询产品细节，已有下单意向，希望服务保持。",
    time: "2025-12-01 08:25",
    customerName: "准备下单的X",
    status: "已关闭"
  },
  {
    id: "A005",
    platformId: "douyin",
    platformName: "抖音",
    riskLevel: "中",
    sentiment: "负面",
    keyword: "安装/售后",
    summary: "安装师傅态度一般，整体过程还算顺利，建议加强售后回访。",
    time: "2025-12-01 07:58",
    customerName: "体验一般的D",
    status: "待处理"
  },
  {
    id: "A006",
    platformId: "rednote",
    platformName: "小红书",
    riskLevel: "高",
    sentiment: "负面",
    keyword: "质量/真假",
    summary: "收到实物与图不一致，用户担心是否为正品，准备申请平台介入。",
    time: "2025-12-01 07:26",
    customerName: "较真的C",
    status: "待处理"
  },
  {
    id: "A007",
    platformId: "kuaishou",
    platformName: "快手",
    riskLevel: "低",
    sentiment: "中性",
    keyword: "价格/活动",
    summary: "刚下单就看到降价活动，正在联系客服申请补差价。",
    time: "2025-12-01 06:48",
    customerName: "差一块很难受",
    status: "处理中"
  },
  {
    id: "A008",
    platformId: "weibo",
    platformName: "微博",
    riskLevel: "无风险",
    sentiment: "正面",
    keyword: "好评/推荐",
    summary: "真实体验不错，已经推荐给身边朋友，希望品牌继续保持。",
    time: "2025-12-01 06:15",
    customerName: "真心推荐官",
    status: "已关闭"
  }
];

// 风险客户
const riskCustomers = [
  {
    id: "C001",
    nickname: "小陈想退货",
    platformId: "douyin",
    platformName: "抖音",
    riskLevel: "高",
    lastInteraction: "2025-12-01 09:42",
    tags: ["退款申请", "多次@官方"],
    contactHint: "建议优先电话联系并主动给出解决方案。"
  },
  {
    id: "C002",
    nickname: "认真维权的R",
    platformId: "weibo",
    platformName: "微博",
    riskLevel: "高",
    lastInteraction: "2025-12-01 08:52",
    tags: ["维权倾向", "可能扩散"],
    contactHint: "安排有经验的客服一对一沟通，给出安抚和补偿。"
  },
  {
    id: "C003",
    nickname: "较真的C",
    platformId: "rednote",
    platformName: "小红书",
    riskLevel: "中",
    lastInteraction: "2025-12-01 07:26",
    tags: ["质量存疑", "担心假货"],
    contactHint: "提供权威认证与溯源码信息，稳定情绪。"
  },
  {
    id: "C004",
    nickname: "慢半拍的奇奇",
    platformId: "rednote",
    platformName: "小红书",
    riskLevel: "低",
    lastInteraction: "2025-12-01 09:18",
    tags: ["排队体验", "整体满意"],
    contactHint: "可发放小额优惠券，提升好感度。"
  },
  {
    id: "C005",
    nickname: "差一块很难受",
    platformId: "kuaishou",
    platformName: "快手",
    riskLevel: "低",
    lastInteraction: "2025-12-01 06:48",
    tags: ["价格敏感", "补差处理中"],
    contactHint: "确保补差及时到账，并适当致歉。"
  },
  {
    id: "C006",
    nickname: "准备下单的X",
    platformId: "shipinhao",
    platformName: "视频号",
    riskLevel: "无风险",
    lastInteraction: "2025-12-01 08:25",
    tags: ["高意向", "已咨询细节"],
    contactHint: "主动跟进催单，可搭配赠品提升转化率。"
  }
];

module.exports = {
  overview,
  platformSummary,
  alerts,
  riskCustomers,
  platformOptions
};
