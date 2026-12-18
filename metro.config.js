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

// '@seed' = data for the local WEB preview only. Your own history (assets/data/seed.json, git-ignored, never
// uploaded to EAS) if you built one; otherwise, or with FORMA_DEMO=1, a made-up demo athlete
// (assets/data/seed.demo.json, scripts/build_demo_seed.py). Phone bundles (APK builds and `eas update`)
// always get the empty file, so personal health data never ships inside an update.
const seedFile = path.join(__dirname, 'assets/data/seed.json');
const demoSeed = path.join(__dirname, 'assets/data/seed.demo.json');
const emptySeed = path.join(__dirname, 'assets/data/seed.empty.json');
const webSeed = !process.env.FORMA_DEMO && fs.existsSync(seedFile) ? seedFile : fs.existsSync(demoSeed) ? demoSeed : emptySeed;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === '@seed') {
    return { type: 'sourceFile', filePath: platform === 'web' ? webSeed : emptySeed };
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
