const app = getApp();
const {
  DEFAULT_MONITOR_CONFIG,
  buildPlatformOptions,
  formatMonitorInterval,
  saveMonitorConfig
} = require("../../utils/monitorConfig");
const { withUserReady } = require("../../utils/appReady");

Page({
  data: {
    statusBarHeight: 20,
    navBarHeight: 44,
    canGoBack: false,
    currentUser: null,
    userName: "访客",
    statusLabel: "未知",
    maskedOpenid: "",
    assignedKeywords: [],
    monitorConfig: { ...DEFAULT_MONITOR_CONFIG },
    platformOptions: buildPlatformOptions({}, ""),
    intervalLabel: formatMonitorInterval(DEFAULT_MONITOR_CONFIG.intervalMinutes),
    intervalOptions: [60, 240, 720, 1440],
    intervalOptionsDisplay: ["1 小时", "4 小时", "12 小时", "24 小时"],
    intervalIndex: 1
  },

  async onLoad() {
    const windowInfo = wx.getWindowInfo();
    const menuButton = wx.getMenuButtonBoundingClientRect();
    this.setData({
      statusBarHeight: windowInfo.statusBarHeight,
      navBarHeight: menuButton.height + (menuButton.top - windowInfo.statusBarHeight) * 2,
      canGoBack: getCurrentPages().length > 1
    });
  },

  onShow: withUserReady(async function onShow(_options, profile) {
    this.loadMonitorConfig();
    this.loadCurrentUser(profile);
  }, {
    fallbackMessage: "加载用户信息失败",
    logLabel: "mine onShow failed"
  }),

  loadCurrentUser(profile) {
    const openid = profile.openid || "";
    this.setData({
      currentUser: profile,
      userName: profile.name,
      userAvatar: profile.avatar,
      statusLabel: profile.status === "active" ? "正常" : "已停用",
      maskedOpenid: this.maskOpenid(openid),
      assignedKeywords: profile.keywords || [],
      platformOptions: buildPlatformOptions(profile.planforms, profile.role)
    });
  },

  maskOpenid(openid) {
    if (!openid) return "";
    if (openid.length <= 10) return openid;
    return openid.slice(0, 6) + "..." + openid.slice(-4);
  },

  loadMonitorConfig() {
    const globalConfig = app.globalData.monitorConfig || DEFAULT_MONITOR_CONFIG;
    const idx = this.data.intervalOptions.indexOf(globalConfig.intervalMinutes);
    const intervalIndex = idx === -1 ? 1 : idx;

    this.setData({
      monitorConfig: globalConfig,
      intervalIndex,
      intervalLabel: formatMonitorInterval(globalConfig.intervalMinutes)
    });
  },

  onIntervalChange(e) {
    wx.showToast({
      title: "暂不可修改",
      icon: "none"
    });
    return;
    const index = parseInt(e.detail.value, 10) || 0;
    const minutes = this.data.intervalOptions[index] || 360;
    this.setData({
      intervalIndex: index,
      intervalLabel: formatMonitorInterval(minutes),
      monitorConfig: {
        ...this.data.monitorConfig,
        intervalMinutes: minutes
      }
    });
  },

  onSaveConfig() {
    const nextConfig = saveMonitorConfig(this.data.monitorConfig);
    app.globalData.monitorConfig = nextConfig;
    wx.showToast({
      title: "已保存",
      icon: "success"
    });
  },

  onGoBack() {
    wx.navigateBack({ delta: 1 });
  },

  onGoHome() {
    wx.reLaunch({ url: '/pages/monitor/monitor' });
  },

  onGoAdmin() {}
});
