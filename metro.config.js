const fs = require('fs');
const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// expo-sqlite on web (used only for the browser preview) needs wasm and these headers.
config.resolver.assetExts.push('wasm');
// Rest chime (src/restSound.ts): 10 min of silence + chime as Ogg Opus (~150 KB; AAC/MP3 silence would be MBs).
config.resolver.assetExts.push('ogg');
config.server.enhanceMiddleware = (middleware) => (req, res, next) => {
  res.setHeader('Cross-Origin-Embedder-Policy', 'credentialless');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  middleware(req, res, next);
};

// '@seed' = your own history for the local WEB preview only (git-ignored, never uploaded to EAS).
// Phone bundles (APK builds and `eas update`, which bundle locally) always get the empty file,
// so personal health data never ships inside an update. The phone gets everything from the online database.
const seedFile = path.join(__dirname, 'assets/data/seed.json');
const emptySeed = path.join(__dirname, 'assets/data/seed.empty.json');
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === '@seed') {
    const useSeed = platform === 'web' && fs.existsSync(seedFile);
    return { type: 'sourceFile', filePath: useSeed ? seedFile : emptySeed };
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
