// Adds the Wear OS app (watch/) to the generated android/ project as the Gradle module :watch.
// The phone APK does not contain it: `eas build --profile watch` builds it on its own.
const { withSettingsGradle } = require('expo/config-plugins');

module.exports = (config) => withSettingsGradle(config, (cfg) => {
  if (!cfg.modResults.contents.includes("include ':watch'")) {
    cfg.modResults.contents += "\ninclude ':watch'\nproject(':watch').projectDir = new File(rootDir, '../watch')\n";
  }
  return cfg;
});
