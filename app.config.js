// Everything lives in app.json; this file only adds the Firebase file that push on Android needs (FCM).
// On EAS, GOOGLE_SERVICES_JSON is a file variable (its value is the path of google-services.json on the build
// machine; docs/eas-setup.md, step 3). Locally, a google-services.json at the root also works (kept out of Git).
// Without either, the build still works and the app simply gets no push token on Android.
const fs = require('node:fs');

module.exports = ({ config }) => {
  // Expo and EAS read the config from the project root.
  const file =
    process.env.GOOGLE_SERVICES_JSON || (fs.existsSync('google-services.json') ? './google-services.json' : undefined);
  if (!file) return config;
  return { ...config, android: { ...config.android, googleServicesFile: file } };
};
