const app = getApp();
const mock = require("../../utils/mockData.js");
const {
  DEFAULT_MONITOR_CONFIG,
  formatMonitorInterval,
  isPlatformEnabled
} = require("../../utils/monitorConfig");
const { withUserReady } = require("../../utils/appReady");

Page({
  data: {
    platformId: "",
    platformInfo: {},
    monitorConfig: { ...DEFAULT_MONITOR_CONFIG },
    intervalLabel: formatMonitorInterval(DEFAULT_MONITOR_CONFIG.intervalMinutes),
    isMonitored: true,
    alerts: [],
    riskCustomers: []
  },

  onLoad: withUserReady(async function onLoad(options, profile) {
    const platformId = options.platformId || "";
    this.setData({ platformId });
    this.loadData(profile);
  }, {
    fallbackMessage: "加载失败",
    logLabel: "platform onLoad failed"
  }),

  onShow: withUserReady(async function onShow(_options, profile) {
    // 返回平台页时，刷新监控配置（是否勾选）
    this.loadMonitorConfig(profile);
  }, {
    fallbackMessage: "加载失败",
    logLabel: "platform onShow failed"
  }),

  loadMonitorConfig(profile) {
    const config = app.globalData.monitorConfig || DEFAULT_MONITOR_CONFIG;
    const isMonitored = isPlatformEnabled(profile, this.data.platformId);
    this.setData({
      monitorConfig: config,
      intervalLabel: formatMonitorInterval(config.intervalMinutes),
      isMonitored
    });
  },

  loadData(profile) {
    const platform = mock.platformSummary.find(
      p => p.id === this.data.platformId
    ) || {
      id: this.data.platformId,
      name: "未知平台"
    };

    let riskBadgeClass = "badge-risk-safe";
    if (platform.riskLevelKey === "high") {
      riskBadgeClass = "badge-risk-high";
    } else if (platform.riskLevelKey === "medium") {
      riskBadgeClass = "badge-risk-medium";
    } else if (platform.riskLevelKey === "low") {
      riskBadgeClass = "badge-risk-low";
    }
    const positiveRatio = platform.positiveRatio || 0;
    const platformInfo = {
      ...platform,
      riskBadgeClass: "badge " + riskBadgeClass,
      positiveRatioText: (positiveRatio * 100).toFixed(0) + "%"
    };

    const alerts = mock.alerts
      .filter(a => a.platformId === this.data.platformId)
      .map(a => {
        let riskBadgeClassAlert = "badge-risk-safe";
        let riskLevelText = "无风险";
        if (a.riskLevel === "高") {
          riskBadgeClassAlert = "badge-risk-high";
          riskLevelText = "高风险";
        } else if (a.riskLevel === "中") {
          riskBadgeClassAlert = "badge-risk-medium";
          riskLevelText = "中风险";
        } else if (a.riskLevel === "低") {
          riskBadgeClassAlert = "badge-risk-low";
          riskLevelText = "低风险";
        }
        return {
          ...a,
          riskBadgeClass: "badge " + riskBadgeClassAlert,
          riskLevelText
        };
      });

    const riskCustomers = mock.riskCustomers
      .filter(c => c.platformId === this.data.platformId)
      .map(c => {
        let riskBadgeClassCustomer = "badge-risk-safe";
        let riskLevelText = "无风险";
        if (c.riskLevel === "高") {
          riskBadgeClassCustomer = "badge-risk-high";
          riskLevelText = "高风险";
        } else if (c.riskLevel === "中") {
          riskBadgeClassCustomer = "badge-risk-medium";
          riskLevelText = "中风险";
        } else if (c.riskLevel === "低") {
          riskBadgeClassCustomer = "badge-risk-low";
          riskLevelText = "低风险";
        }
        return {
          ...c,
          riskBadgeClass: "badge " + riskBadgeClassCustomer,
          riskLevelText
        };
      });

    this.setData({
      platformInfo,
      alerts,
      riskCustomers
    });

    // 顺便更新标题
    if (platform.name) {
      wx.setNavigationBarTitle({
        title: platform.name + "舆情监控"
      });
    }

    // 加载监控配置
    this.loadMonitorConfig(profile);
  }
});
