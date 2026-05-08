// app.js
const { callCloud } = require("./utils/cloud");
const { loadMonitorConfig, normalizePlanforms } = require("./utils/monitorConfig");

function buildGlobalData() {
  return {
    monitorConfig: loadMonitorConfig(),
    currentUser: null,
    currentUserPromise: null,
    appReadyPromise: null
  };
}

App({
  onLaunch() {
    this.globalData = buildGlobalData();
    this.globalData.appReadyPromise = this.initializeApp();
  },

  initializeApp() {
    return Promise.resolve();
  },

  ensureAppReady() {
    if (this.globalData.appReadyPromise) {
      return this.globalData.appReadyPromise;
    }

    this.globalData.appReadyPromise = this.initializeApp();
    return this.globalData.appReadyPromise;
  },

  ensureCurrentUser(forceRefresh) {
    if (!forceRefresh && this.globalData.currentUser) {
      return Promise.resolve(this.globalData.currentUser);
    }

    if (!forceRefresh && this.globalData.currentUserPromise) {
      return this.globalData.currentUserPromise;
    }

    this.globalData.currentUserPromise = this.ensureAppReady()
      .then(() => callCloud("getCurrentUserProfile", {}, "获取用户信息失败"))
      .then(profile => {
        profile = profile || {};
        profile.keywords = Array.isArray(profile.keywords) ? profile.keywords : [];
        profile.planforms = normalizePlanforms(profile.planforms);
        this.globalData.currentUser = profile;
        return profile;
      }).finally(() => {
        this.globalData.currentUserPromise = null;
      });

    return this.globalData.currentUserPromise;
  },

  getMonitorKeywordStorageKey(openid) {
    return "monitor_keyword_" + (openid || "guest");
  },

  getCachedKeyword(openid) {
    return wx.getStorageSync(this.getMonitorKeywordStorageKey(openid));
  },

  setCachedKeyword(openid, keyword) {
    if (!openid || !keyword) return;
    wx.setStorageSync(this.getMonitorKeywordStorageKey(openid), keyword);
  },

  clearCachedKeyword(openid) {
    wx.removeStorageSync(this.getMonitorKeywordStorageKey(openid));
  }
});
