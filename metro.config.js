const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);

// Karena dari _layout.tsx kamu memanggil "../global.css", 
// berarti posisi global.css ada di dalam folder src.
module.exports = withNativeWind(config, { input: "./src/global.css" });