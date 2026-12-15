/** Shared app.json settings plus build-specific app identity. Local development defaults to QA. */
module.exports = ({ config }) => {
  const variant = process.env.APP_VARIANT || 'qa';
  if (!['qa', 'production'].includes(variant)) {
    throw new Error('APP_VARIANT must be qa or production.');
  }
  const production = variant === 'production';
  const identifier = production ? 'com.onegha.app' : 'com.onegha.app.qa';
  return {
    ...config,
    name: production ? 'GHA' : 'GHA QA',
    scheme: production ? 'onegha' : 'onegha-qa',
    ios: { ...config.ios, bundleIdentifier: identifier },
    android: {
      ...config.android,
      package: identifier,
      // Register the production package in Firebase and supply its own configuration.
      googleServicesFile: production
        ? (process.env.GOOGLE_SERVICES_JSON_PRODUCTION || './google-services.production.json')
        : './google-services.json',
    },
    extra: { ...config.extra, appVariant: variant },
  };
};
