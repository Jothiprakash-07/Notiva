const { withAppBuildGradle } = require("expo/config-plugins");

const applySigning = 'apply from: rootProject.file("../plugins/notiva-release-signing.gradle")';
const templateSigning = /(^[ \t]*release \{\r?\n)(?:[ \t]*\/\/[^\r\n]*\r?\n)*[ \t]*signingConfig signingConfigs\.debug[ \t]*\r?\n/m;

module.exports = function withReleaseSigning(config) {
  return withAppBuildGradle(config, mod => {
    if (mod.modResults.language !== "groovy") {
      throw new Error("Notiva release signing requires a Groovy app build.gradle.");
    }

    const source = mod.modResults.contents;
    if (source.includes(applySigning)) {
      if (templateSigning.test(source)) throw new Error("Release still selects the debug signing config.");
      return mod;
    }
    if (!templateSigning.test(source)) {
      throw new Error("Cannot locate the Expo release signing template. Review the app build.gradle.");
    }

    mod.modResults.contents = source.replace(templateSigning, "$1").trimEnd() + "\n\n" + applySigning + "\n";
    return mod;
  });
};
