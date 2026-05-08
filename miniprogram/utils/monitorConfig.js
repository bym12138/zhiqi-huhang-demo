const MONITOR_CONFIG_STORAGE_KEY = "monitor_config";

const MONITOR_PLATFORM_OPTIONS = [
  { id: "douyin", name: "抖音" },
  { id: "rednote", name: "小红书" }
];

const DEFAULT_MONITOR_CONFIG = {
  intervalMinutes: 240
};

function normalizeMonitorConfig(config) {
  const intervalMinutes = Number(config && config.intervalMinutes) || DEFAULT_MONITOR_CONFIG.intervalMinutes;
  return {
    intervalMinutes
  };
}

function loadMonitorConfig() {
  const cached = wx.getStorageSync(MONITOR_CONFIG_STORAGE_KEY);
  return normalizeMonitorConfig(cached);
}

function saveMonitorConfig(config) {
  const nextConfig = normalizeMonitorConfig(config);
  wx.setStorageSync(MONITOR_CONFIG_STORAGE_KEY, nextConfig);
  return nextConfig;
}

function formatMonitorInterval(minutes) {
  const value = Number(minutes) || DEFAULT_MONITOR_CONFIG.intervalMinutes;
  if (value % 60 === 0) {
    return `${value / 60} 小时`;
  }
  return `${value} 分钟`;
}

function normalizePlanforms(planforms) {
  return MONITOR_PLATFORM_OPTIONS.reduce((result, option) => {
    result[option.id] = planforms && Number(planforms[option.id]) === 1 ? 1 : 0;
    return result;
  }, {});
}

function getEnabledPlatformsFromPlanforms(planforms) {
  const normalized = normalizePlanforms(planforms);
  return MONITOR_PLATFORM_OPTIONS
    .filter(option => normalized[option.id] === 1)
    .map(option => option.id);
}

function getEnabledPlatformsFromProfile(profile) {
  if (profile && profile.role === "admin") {
    return MONITOR_PLATFORM_OPTIONS.map(option => option.id);
  }
  return getEnabledPlatformsFromPlanforms(profile && profile.planforms);
}

function buildPlatformOptions(planforms, role) {
  const enabledPlatforms = getEnabledPlatformsFromProfile({ role, planforms });
  return MONITOR_PLATFORM_OPTIONS.map(option => ({
    ...option,
    checked: enabledPlatforms.indexOf(option.id) !== -1
  }));
}

function isPlatformEnabled(profile, platformId) {
  return getEnabledPlatformsFromProfile(profile).indexOf(platformId) !== -1;
}

module.exports = {
  DEFAULT_MONITOR_CONFIG,
  MONITOR_PLATFORM_OPTIONS,
  normalizeMonitorConfig,
  loadMonitorConfig,
  saveMonitorConfig,
  formatMonitorInterval,
  normalizePlanforms,
  getEnabledPlatformsFromPlanforms,
  getEnabledPlatformsFromProfile,
  buildPlatformOptions,
  isPlatformEnabled
};
