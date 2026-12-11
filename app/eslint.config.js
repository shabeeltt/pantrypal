// expo's recommended rules for react native code
const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ["dist/*", ".expo/*"],
  },
  {
    rules: {
      // this one is for html pages. in react native, "we'll" in a <Text> is fine
      "react/no-unescaped-entities": "off",
    },
  },
]);
