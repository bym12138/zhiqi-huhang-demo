import * as echarts from "../../components/ec-canvas/echarts";
const app = getApp();
const mock = require("../../utils/mockData.js");
const {
  DEFAULT_MONITOR_CONFIG,
  formatMonitorInterval,
  getEnabledPlatformsFromProfile
} = require("../../utils/monitorConfig");
const { withUserReady } = require("../../utils/appReady");

// 取当前“我的”配置下要监控的平台列表
function getActivePlatforms(profile) {
  const enabled = getEnabledPlatformsFromProfile(profile || app.globalData.currentUser);

  return (mock.platformSummary || []).filter(
    item => enabled.indexOf(item.id) !== -1
  );
}

// 构建柱状图配置（总舆情 + 风险舆情）
function buildBarOption(profile) {
  const list = getActivePlatforms(profile);
  const names = list.map(item => item.name);
  const total = list.map(item => item.totalMentions);
  const risk = list.map(item => item.riskMentions);

  return {
    backgroundColor: "transparent",
    tooltip: {
      trigger: "axis"
    },
    legend: {
      data: ["总舆情量", "风险舆情量"],
      textStyle: {
        color: "#e5e7eb",
        fontSize: 10
      }
    },
    grid: {
      left: 40,
      right: 20,
      top: 40,
      bottom: 40
    },
    xAxis: {
      type: "category",
      data: names,
      axisLine: {
        lineStyle: {
          color: "#4b5563"
        }
      },
      axisLabel: {
        color: "#e5e7eb"
      }
    },
    yAxis: {
      type: "value",
      axisLine: {
        lineStyle: {
          color: "#4b5563"
        }
      },
      axisLabel: {
        color: "#9ca3af"
      },
      splitLine: {
        lineStyle: {
          color: "#1f2937"
        }
      }
    },
    series: [{
        name: "总舆情量",
        type: "bar",
        data: total,
        barWidth: 16
      },
      {
        name: "风险舆情量",
        type: "bar",
        data: risk,
        barWidth: 16
      }
    ]
  };
}

// 构建饼图配置（按平台风险舆情占比）
function buildPieOption(profile) {
  const list = getActivePlatforms(profile);
  const data = list.map(item => ({
    name: item.name,
    value: item.riskMentions
  }));

  return {
    backgroundColor: "transparent",
    tooltip: {
      trigger: "item"
    },
    legend: {
      bottom: 0,
      textStyle: {
        color: "#9ca3af",
        fontSize: 10
      }
    },
    series: [{
      name: "风险舆情占比",
      type: "pie",
      radius: ["40%", "70%"],
      center: ["50%", "40%"],
      avoidLabelOverlap: false,
      label: {
        color: "#e5e7eb",
        formatter: "{b}\\n{d}%"
      },
      labelLine: {
        length: 10,
        length2: 6
      },
      data
    }]
  };
}

// ✅ 顶层函数声明（会被 JS 提升，data 里可以直接用）
function initBarChart(canvas, width, height, dpr) {
  const chart = echarts.init(canvas, null, {
    width,
    height,
    devicePixelRatio: dpr
  });
  canvas.setChart(chart);
  chart.setOption(buildBarOption());
  return chart;
}

function initPieChart(canvas, width, height, dpr) {
  const chart = echarts.init(canvas, null, {
    width,
    height,
    devicePixelRatio: dpr
  });
  canvas.setChart(chart);
  chart.setOption(buildPieOption());
  return chart;
}

Page({
  data: {
    barEc: {
      onInit: initBarChart
    },
    pieEc: {
      onInit: initPieChart
    },
    monitorConfig: { ...DEFAULT_MONITOR_CONFIG },
    intervalLabel: formatMonitorInterval(DEFAULT_MONITOR_CONFIG.intervalMinutes),
    platformStats: [],
    riskSummary: {
      risk: 0,
      safe: 0,
      total: 0
    }
  },

  onShow: withUserReady(async function onShow(_options, profile) {
    const cfg = app.globalData.monitorConfig || DEFAULT_MONITOR_CONFIG;

    this.setData({
      monitorConfig: cfg,
      intervalLabel: formatMonitorInterval(cfg.intervalMinutes),
      platformStats: getActivePlatforms(profile),
      riskSummary: this.buildRiskSummary(profile)
    });
  }, {
    fallbackMessage: "加载失败",
    logLabel: "charts onShow failed"
  }),

  buildRiskSummary(profile) {
    const summary = getActivePlatforms(profile).reduce((result, item) => {
      result.risk += item.riskMentions || 0;
      result.total += item.totalMentions || 0;
      return result;
    }, {
      risk: 0,
      safe: 0,
      total: 0
    });

    summary.safe = summary.total - summary.risk;
    return summary;
  },

  goToList() {
    wx.navigateTo({
      url: "/pages/index/index"
    });
  }

});
