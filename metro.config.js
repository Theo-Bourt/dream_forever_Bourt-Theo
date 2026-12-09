// Learn more https://docs.expo.dev/guides/customizing-metro
const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// expo-sqlite sur le web : SQLite est compilé en WebAssembly (.wasm)
config.resolver.assetExts.push('wasm');

// expo-sqlite sur le web a besoin de SharedArrayBuffer, qui exige ces en-têtes.
// (Inutile sur Android / iOS.)
config.server.enhanceMiddleware = (middleware) => (req, res, next) => {
  res.setHeader('Cross-Origin-Embedder-Policy', 'credentialless');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  middleware(req, res, next);
};

module.exports = config;
