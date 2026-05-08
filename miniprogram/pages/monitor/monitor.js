const app = getApp();
const { callCloud } = require("../../utils/cloud");
const { withUserReady } = require("../../utils/appReady");

const EMPTY_SUMMARY = {
  total: 0,
  positiveCount: 0,
  neutralCount: 0,
  negativeCount: 0,
  positiveRate: 0,
  neutralRate: 0,
  negativeRate: 0,
  totalLikes: 0,
  totalComments: 0,
  totalShares: 0,
  needReviewCount: 0
};

const SOURCE_NAME_MAP = {
  douyin: "抖音",
  rednote: "小红书",
  kuaishou: "快手",
  weibo: "微博",
  shipinhao: "视频号"
};

const DEFAULT_PLATFORMS = [
  {
    name: "抖音",
    icon: "🎵",
    source: "douyin",
    total: 0,
    positiveRate: 0,
    negativeCount: 0,
    color: "#000000"
  },
  {
    name: "小红书",
    icon: "📕",
    source: "rednote",
    total: 0,
    positiveRate: 0,
    negativeCount: 0,
    color: "#ff2442"
  }
];

function buildShareTitle(keyword) {
  return keyword ? `舆情监控 - ${keyword}` : "舆情监控";
}

function buildSharePath(keyword) {
  if (!keyword || keyword === "请选择关键词" || keyword === "暂无可用关键词") {
    return "/pages/monitor/monitor";
  }

  return `/pages/monitor/monitor?keyword=${encodeURIComponent(keyword)}`;
}

function buildProfileState(profile) {
  const accessDenied = (profile.status || "active") !== "active";
  return {
    currentUser: profile,
    roleLabel: profile.role === "admin" ? "管理员" : "普通用户",
    accessDenied,
    accessDeniedMessage: accessDenied ? "当前账号已被停用，请联系管理员。" : ""
  };
}

function buildEmptyKeywordState(role) {
  return {
    keyword: "暂无可用关键词",
    hasKeyword: false,
    emptyKeywordMessage: role === "admin"
      ? "当前没有可监控的关键词，请先在上游系统维护关键词。"
      : "当前账号还没有分配关键词，请联系管理员分配。"
  };
}

function normalizeCrawlTimes(data) {
  return (Array.isArray(data) ? data : [])
    .filter(item => item && item.latest_create_time)
    .map(item => ({
      source: item.source,
      name: SOURCE_NAME_MAP[item.source] || item.source,
      time: item.latest_create_time
    }));
}

function pickLatestCrawlTime(items) {
  return items.reduce((latest, item) => {
    if (latest === "--" || item.time > latest) {
      return item.time;
    }
    return latest;
  }, "--");
}

function buildCrawlTimeState(items, isAdmin) {
  if (isAdmin) {
    return {
      crawlTimes: items,
      lastCrawlTime: items.length > 0 ? items[0].time : "--"
    };
  }

  return {
    lastCrawlTime: pickLatestCrawlTime(items),
    crawlTimes: []
  };
}

function buildSummaryState(data) {
  const total = data.total || 0;
  const positiveCount = data.positive || 0;
  const neutralCount = data.neutral || 0;
  const negativeCount = data.negative || 0;

  return {
    "summary.total": total,
    "summary.positiveCount": positiveCount,
    "summary.neutralCount": neutralCount,
    "summary.negativeCount": negativeCount,
    "summary.positiveRate": total > 0 ? Math.round((positiveCount / total) * 100) : 0,
    "summary.neutralRate": total > 0 ? Math.round((neutralCount / total) * 100) : 0,
    "summary.negativeRate": total > 0 ? Math.round((negativeCount / total) * 100) : 0
  };
}

function buildPlatformState(list) {
  const sourceMap = {
    rednote: "rednote",
    douyin: "douyin"
  };

  return DEFAULT_PLATFORMS.map((platform) => {
    const item = (list || []).find((entry) => sourceMap[entry.source] === platform.source || entry.source === platform.source);
    if (!item) {
      return { ...platform };
    }

    const total = parseInt(item.total, 10) || 0;
    const positive = parseInt(item.positive, 10) || 0;
    const negative = parseInt(item.negative, 10) || 0;

    return {
      ...platform,
      total,
      positiveRate: total > 0 ? Math.round((positive / total) * 100) : 0,
      negativeCount: negative
    };
  });
}

Page({
  data: {
    statusBarHeight: 20,
    navBarHeight: 44,
    canGoBack: false,
    keyword: "请选择关键词",
    keywordList: [],
    showKeywordPicker: false,
    keywordLoading: false,
    currentUser: null,
    roleLabel: "访客",
    accessDenied: false,
    accessDeniedMessage: "",
    hasKeyword: false,
    emptyKeywordMessage: "",
    timeRange: "180days",
    timeRangeOptions: [
      { value: "1day", label: "今天" },
      { value: "7days", label: "近7天" },
      { value: "180days", label: "近半年" }
    ],
    summary: {
      ...EMPTY_SUMMARY
    },
    platforms: DEFAULT_PLATFORMS,
    lastCrawlTime: "--",
    crawlTimes: [],
    loading: false,
    refreshing: false
  },

  onLoad: withUserReady(async function onLoad(options, profile) {
    const windowInfo = wx.getWindowInfo();
    const menuButton = wx.getMenuButtonBoundingClientRect();

    this.setData({
      statusBarHeight: windowInfo.statusBarHeight,
      navBarHeight: menuButton.height + (menuButton.top - windowInfo.statusBarHeight) * 2,
      canGoBack: getCurrentPages().length > 1
    });

    await this.initializePage(options || {}, profile);
  }, {
    fallbackMessage: "加载失败",
    logLabel: "monitor onLoad failed",
    onError() {
      this.setData({ loading: false });
      wx.hideLoading();
    }
  }),

  onShareAppMessage() {
    return {
      title: buildShareTitle(this.data.keyword),
      path: buildSharePath(this.data.keyword)
    };
  },

  async initializePage(options, profile) {
    this.setData({ loading: true });
    wx.showLoading({ mask: true });
    const profileState = buildProfileState(profile);
    this.setData(profileState);

    try {
      if (profileState.accessDenied) {
        this.resetMetrics();
        return;
      }

      const keywordList = await this.loadKeywords();
      const keyword = this.resolveCurrentKeyword(options.keyword, keywordList, profile.openid);

      if (!keyword) {
        this.setData(buildEmptyKeywordState(profile.role));
        this.resetMetrics();
        return;
      }

      this.setData({
        keyword,
        hasKeyword: true,
        emptyKeywordMessage: ""
      });
      app.setCachedKeyword(profile.openid, keyword);
      await this.refreshData();
    } finally {
      this.setData({ loading: false });
      wx.hideLoading();
    }
  },

  resetMetrics() {
    this.setData({
      summary: {
        ...EMPTY_SUMMARY
      },
      platforms: DEFAULT_PLATFORMS.map(item => ({ ...item }))
    });
  },

  async fetchLastCrawlTime() {
    try {
      const data = await callCloud("getLatestCrawlTime", {
        keyword: this.data.keyword,
        platform: "all"
      }, "加载最近抓取时间失败");
      const items = normalizeCrawlTimes(data);
      const isAdmin = this.data.currentUser && this.data.currentUser.role === "admin";
      this.setData(buildCrawlTimeState(items, isAdmin));
    } catch (e) {
      console.error("fetchLastCrawlTime failed:", e);
    }
  },

  resolveCurrentKeyword(optionKeyword, keywordList, openid) {
    const list = keywordList || [];
    if (list.length === 0) {
      app.clearCachedKeyword(openid);
      return "";
    }

    const allKeywords = list.map(item => item.keyword);
    const cachedKeyword = app.getCachedKeyword(openid);
    const candidates = [optionKeyword, cachedKeyword, allKeywords[0]];
    const picked = candidates.find(item => item && allKeywords.indexOf(item) !== -1);
    if (!picked) {
      app.clearCachedKeyword(openid);
      return "";
    }
    return picked;
  },

  async refreshData() {
    if (!this.data.hasKeyword || this.data.accessDenied) return;
    return Promise.all([this.getCoreNum(), this.getSplitNum(), this.fetchLastCrawlTime()]);
  },

  async getCoreNum() {
    const d = await callCloud("getCoreNum", {
      keyword: this.data.keyword,
      timeRange: this.data.timeRange
    }, "getCoreNum返回异常");
    this.setData(buildSummaryState(d));
  },

  async getSplitNum() {
    const list = await callCloud("getSplitNum", {
      keyword: this.data.keyword,
      timeRange: this.data.timeRange
    }, "getSplitNum返回异常");
    this.setData({ platforms: buildPlatformState(list) });
  },

  async refreshUserKeywordState() {
    const profile = await app.ensureCurrentUser(true);
    const profileState = buildProfileState(profile);
    this.setData(profileState);

    if (profileState.accessDenied) {
      this.resetMetrics();
      return {
        message: profileState.accessDeniedMessage || "当前账号已被停用"
      };
    }

    const keywordList = await this.loadKeywords();
    const keyword = this.resolveCurrentKeyword("", keywordList, profile.openid);

    if (!keyword) {
      this.setData(buildEmptyKeywordState(profile.role));
      this.resetMetrics();
      return {
        message: "暂无新分配关键词"
      };
    }

    this.setData({
      keyword,
      hasKeyword: true,
      emptyKeywordMessage: ""
    });
    app.setCachedKeyword(profile.openid, keyword);
    await this.refreshData();

    return {
      message: "已同步最新关键词"
    };
  },

  async onRefresh() {
    if (this.data.accessDenied) return;
    this.setData({ refreshing: true });

    try {
      const result = this.data.hasKeyword
        ? (await this.refreshData(), { message: "刷新成功" })
        : await this.refreshUserKeywordState();

      wx.showToast({
        title: result.message || "刷新成功",
        icon: "success"
      });
    } catch (err) {
      console.error("onRefresh failed:", err);
      wx.showToast({
        title: err.message || "刷新失败",
        icon: "none"
      });
    } finally {
      this.setData({ refreshing: false });
    }
  },

  async onTimeRangeChange(e) {
    const timeRange = e.currentTarget.dataset.range;
    if (timeRange === this.data.timeRange || !this.data.hasKeyword) return;

    this.setData({ timeRange });
    wx.showLoading({ mask: true });
    try {
      await this.refreshData();
      const target = this.data.timeRangeOptions.find(item => item.value === timeRange);
      wx.showToast({
        title: "已切换至" + (target ? target.label : "新时间范围"),
        icon: "none"
      });
    } catch (err) {
      console.error("onTimeRangeChange failed:", err);
      wx.showToast({
        title: err.message || "切换失败",
        icon: "none"
      });
    } finally {
      wx.hideLoading();
    }
  },

  onNavigateToPlatform(e) {
    if (!this.data.hasKeyword) return;
    const source = e.currentTarget.dataset.source;
    wx.navigateTo({
      url: `/pages/platform/platform?platformId=${source}`
    });
  },

  onViewHotItem(e) {
    const url = e.currentTarget.dataset.url;
    wx.setClipboardData({
      data: url,
      success: () => {
        wx.showToast({
          title: "链接已复制",
          icon: "success"
        });
      }
    });
  },

  onViewAlertItem(e) {
    const item = e.currentTarget.dataset.item;
    const source = item.source || "douyin";
    wx.navigateTo({
      url: `/pages/platform/platform?platformId=${source}`
    });
  },

  onPreviewImage(e) {
    const url = e.currentTarget.dataset.url;
    if (url) {
      wx.previewImage({
        urls: [url],
        current: url
      });
    }
  },

  loadKeywords() {
    this.setData({
      keywordLoading: true
    });
    return callCloud("getKeyWord", {}, "加载关键词失败").then(data => {
      const keywordList = (data || []).filter(item => item && item.keyword);
      this.setData({
        keywordList
      });
      return keywordList;
    }).finally(() => {
      this.setData({
        keywordLoading: false
      });
    });
  },

  onShowKeywordPicker() {
    if (!this.data.hasKeyword) return;
    this.setData({
      showKeywordPicker: true
    });
  },

  onHideKeywordPicker() {
    this.setData({
      showKeywordPicker: false
    });
  },

  onStopPropagation() {},

  async onSelectKeyword(e) {
    const keyword = e.currentTarget.dataset.keyword;
    if (!keyword || keyword === this.data.keyword) {
      this.setData({ showKeywordPicker: false });
      return;
    }

    const previousKeyword = this.data.keyword;
    wx.showLoading({ mask: true });
    this.setData({
      keyword,
      showKeywordPicker: false,
      hasKeyword: true
    });

    try {
      await this.refreshData();
      app.setCachedKeyword(this.data.currentUser && this.data.currentUser.openid, keyword);
    } catch (err) {
      console.error("onSelectKeyword failed:", err);
      this.setData({
        keyword: previousKeyword
      });
      wx.showToast({
        title: err.message || "切换失败",
        icon: "none"
      });
    } finally {
      wx.hideLoading();
    }
  },

  onNavigateToMine() {
    wx.navigateTo({ url: '/pages/mine/mine' });
  },

  onGoBack() {
    wx.navigateBack({
      delta: 1
    });
  }
});
