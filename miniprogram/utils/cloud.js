const mock = require("./mockData");

function pickErrorMessage(input, fallback) {
  if (!input) return fallback || "请求失败";
  if (typeof input === "string") return input;
  if (input instanceof Error) return input.message || fallback || "请求失败";

  const candidates = [
    input.message,
    input.errMsg,
    input.error && input.error.message,
    input.detail && input.detail.message,
    input.response && input.response.data && input.response.data.message,
    input.response && input.response.data && input.response.data.error,
    typeof input.body === "string" ? input.body : ""
  ].filter(Boolean);

  if (candidates.length > 0) {
    return String(candidates[0]);
  }

  return fallback || "请求失败";
}

function ensureBaseCloudEnabled() {
  return true;
}

function initSharedCloud() {
  return Promise.resolve(null);
}

function getSharedCloud() {
  return Promise.resolve(null);
}

function buildMockUserProfile() {
  return {
    openid: "demo-openid",
    role: "user",
    status: "active",
    name: "演示账号",
    avatar: "🧑‍💼",
    keywordLimit: 3,
    keywords: [
      { keyword: "品牌口碑", count: 12 },
      { keyword: "售后反馈", count: 8 },
      { keyword: "新品体验", count: 6 }
    ],
    planforms: {
      douyin: 1,
      rednote: 1
    }
  };
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function buildMockResponse(name, data) {
  if (name === "getCurrentUserProfile") {
    return buildMockUserProfile();
  }

  if (name === "getKeyWord") {
    return buildMockUserProfile().keywords;
  }

  if (name === "getCoreNum") {
    return {
      total: 1320,
      positive: 820,
      neutral: 310,
      negative: 190
    };
  }

  if (name === "getSplitNum") {
    return [
      {
        source: "douyin",
        total: 520,
        positive: 320,
        negative: 72
      },
      {
        source: "rednote",
        total: 360,
        positive: 256,
        negative: 52
      }
    ];
  }

  if (name === "getLatestCrawlTime") {
    return [
      { source: "douyin", latest_create_time: "2026-05-08 09:30" },
      { source: "rednote", latest_create_time: "2026-05-08 09:15" }
    ];
  }

  if (name === "apiGateway") {
    const source = data && data.source;
    const items = source === "rednote"
      ? [
          {
            note_id: "RN-001",
            author: "小红书用户A",
            author_uid: "user_red_001",
            avatar: "https://dummyimage.com/160x160/ffe4ea/cc2444&text=R1",
            description: "体验整体不错，细节服务还可以再优化。",
            like_count: 1280,
            comment_count: 86,
            shared_count: 14,
            keyword: "新品体验",
            publish_time: "2026-05-07 18:20",
            note_url: "https://example.com/rednote/001",
            sentiment: 1,
            cover_url: "https://dummyimage.com/800x500/ffe4ea/cc2444&text=Rednote+1"
          },
          {
            note_id: "RN-002",
            author: "用户B",
            author_uid: "user_red_002",
            avatar: "https://dummyimage.com/160x160/f1f5f9/475569&text=R2",
            description: "排队时间略久，但整体还能接受。",
            like_count: 860,
            comment_count: 42,
            shared_count: 9,
            keyword: "售后反馈",
            publish_time: "2026-05-06 11:05",
            note_url: "https://example.com/rednote/002",
            sentiment: 0,
            cover_url: "https://dummyimage.com/800x500/f1f5f9/475569&text=Rednote+2"
          }
        ]
      : [
          {
            videoId: "DY-001",
            author: "抖音用户A",
            author_uid: "user_dy_001",
            description: "到店和宣传一致，服务流程清楚。",
            publish_time: "2026-05-07 20:12",
            video_url: "https://example.com/douyin/001",
            keyword: "品牌口碑",
            sentiment: 1
          },
          {
            videoId: "DY-002",
            author: "用户B",
            author_uid: "user_dy_002",
            description: "售后回复慢，建议尽快优化。",
            publish_time: "2026-05-06 08:45",
            video_url: "https://example.com/douyin/002",
            keyword: "售后反馈",
            sentiment: -1
          }
        ];

    return {
      items,
      total: items.length,
      positiveCount: items.filter(item => item.sentiment === 1).length,
      neutralCount: items.filter(item => item.sentiment === 0).length,
      negativeCount: items.filter(item => item.sentiment === -1).length
    };
  }

  return clone(mock.overview);
}

function callCloud(name, data, fallbackMessage) {
  try {
    return Promise.resolve(buildMockResponse(name, data));
  } catch (err) {
    console.error(`[mock-cloud:${name}] request failed:`, err);
    throw new Error(pickErrorMessage(err, fallbackMessage));
  }
}

module.exports = {
  ensureBaseCloudEnabled,
  getSharedCloud,
  initSharedCloud,
  callCloud,
  pickErrorMessage
};
