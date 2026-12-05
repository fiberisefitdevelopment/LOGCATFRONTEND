const { useBabelRc, override, overrideDevServer } = require("customize-cra");

const relaxDevServerHosts = () => (config) => {
  config.allowedHosts = "all";
  return config;
};

module.exports = {
  webpack: override(useBabelRc()),
  devServer: overrideDevServer(relaxDevServerHosts()),
};
