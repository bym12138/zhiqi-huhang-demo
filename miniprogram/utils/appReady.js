function pickMessage(err, fallbackMessage) {
  if (err && err.message) {
    return err.message;
  }
  return fallbackMessage || "加载失败";
}

function withUserReady(task, options) {
  const config = options || {};

  return async function wrappedWithUserReady() {
    const args = Array.prototype.slice.call(arguments);
    const normalizedArgs = args.length > 0 ? args : [undefined];
    const app = getApp();

    try {
      const profile = await app.ensureCurrentUser(config.forceRefresh === true);
      return await task.apply(this, normalizedArgs.concat(profile));
    } catch (err) {
      console.error(config.logLabel || "withUserReady failed:", err);

      if (config.showToast !== false) {
        wx.showToast({
          title: pickMessage(err, config.fallbackMessage),
          icon: "none"
        });
      }

      if (typeof config.onError === "function") {
        return config.onError.call(this, err);
      }

      return null;
    }
  };
}

module.exports = {
  withUserReady
};
