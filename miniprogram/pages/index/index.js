const app = getApp();
const mock = require("../../utils/mockData.js");
const { getEnabledPlatformsFromProfile } = require("../../utils/monitorConfig");
const { withUserReady } = require("../../utils/appReady");

Page({
  data: {
    overview: {},
    kpiList: [],
    platforms: [],
    latestAlerts: []
  },

  onLoad: withUserReady(async function onLoad(_options, profile) {
    await this.refreshData(profile);
  }, {
    fallbackMessage: "加载失败",
    logLabel: "index onLoad failed"
  }),

  onShow: withUserReady(async function onShow() {
    // 返回首页时根据最新配置刷新
    await this.refreshData();
  }, {
    fallbackMessage: "加载失败",
    logLabel: "index onShow failed"
  }),

  onPullDownRefresh() {
    this.refreshData(() => {
      wx.stopPullDownRefresh();
    });
  },

  async refreshData(profile, done) {
    let currentProfile = profile;
    let complete = done;

    if (typeof currentProfile === "function") {
      complete = currentProfile;
      currentProfile = null;
    }

    try {
      const readyProfile = currentProfile || await app.ensureCurrentUser();
      const enabled = getEnabledPlatformsFromProfile(readyProfile);
      const platforms = mock.platformSummary.filter(item => {
        return enabled.indexOf(item.id) !== -1;
      });

      const alerts = mock.alerts.filter(alert => {
        return enabled.indexOf(alert.platformId) !== -1;
      });

      let totalMentions = 0;
      let riskMentions = 0;
      platforms.forEach(p => {
        totalMentions += p.totalMentions;
        riskMentions += p.riskMentions;
      });
      const safeMentions = totalMentions - riskMentions;
      const pendingAlerts = alerts.filter(a => a.status === "待处理").length;
      const riskCustomers = mock.riskCustomers.filter(c => {
        return enabled.indexOf(c.platformId) !== -1;
      }).length;

      const overview = {
        totalMentions,
        riskMentions,
        safeMentions,
        pendingAlerts,
        riskCustomers,
        lastUpdated: mock.overview.lastUpdated
      };

      const kpiList = [
        {
          key: "total",
          title: "24H 总舆情量",
          value: totalMentions,
          desc: "当前筛选平台的舆情总量"
        },
        {
          key: "risk",
          title: "风险舆情量",
          value: riskMentions,
          desc: "中高风险相关的舆情"
        },
        {
          key: "pending",
          title: "待处理告警",
          value: pendingAlerts,
          desc: "建议在 2 小时内完成处理"
        },
        {
          key: "riskCustomers",
          title: "风险客户数",
          value: riskCustomers,
          desc: "需要重点关注和安抚的用户"
        }
      ];

      const platformsView = platforms.map(p => {
        let riskBadgeClass = "badge-risk-safe";
        if (p.riskLevelKey === "high") {
          riskBadgeClass = "badge-risk-high";
        } else if (p.riskLevelKey === "medium") {
          riskBadgeClass = "badge-risk-medium";
        } else if (p.riskLevelKey === "low") {
          riskBadgeClass = "badge-risk-low";
        }
        return {
          ...p,
          riskBadgeClass: "badge " + riskBadgeClass
        };
      });

      const latestAlerts = alerts.slice(0, 5).map(a => {
        let riskBadgeClass = "badge-risk-safe";
        let riskLevelText = "无风险";
        if (a.riskLevel === "高") {
          riskBadgeClass = "badge-risk-high";
          riskLevelText = "高风险";
        } else if (a.riskLevel === "中") {
          riskBadgeClass = "badge-risk-medium";
          riskLevelText = "中风险";
        } else if (a.riskLevel === "低") {
          riskBadgeClass = "badge-risk-low";
          riskLevelText = "低风险";
        }
        return {
          ...a,
          riskBadgeClass: "badge " + riskBadgeClass,
          riskLevelText
        };
      });

      this.setData({
        overview,
        kpiList,
        platforms: platformsView,
        latestAlerts
      });
    } catch (err) {
      console.error("refreshData failed:", err);
      wx.showToast({
        title: err.message || "加载失败",
        icon: "none"
      });
    } finally {
      if (typeof complete === "function") {
        complete();
      }
    }
  }
});
