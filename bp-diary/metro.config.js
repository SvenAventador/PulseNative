const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

const assetExts = Array.from(new Set([...(config.resolver.assetExts ?? []), 'sql']));
const sourceExts = (config.resolver.sourceExts ?? []).filter((ext) => ext !== 'sql');

module.exports = {
    ...config,
    resolver: {
        ...config.resolver,
        assetExts,
        sourceExts,
    },
};