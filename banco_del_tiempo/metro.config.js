// Configuración para que expo-sqlite funcione también en la versión web (npx expo start --web)
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// expo-sqlite en web usa un archivo .wasm
config.resolver.assetExts.push('wasm');

// El navegador exige estos encabezados para usar la base de datos en web
config.server.enhanceMiddleware = (middleware) => (req, res, next) => {
  res.setHeader('Cross-Origin-Embedder-Policy', 'credentialless');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  middleware(req, res, next);
};

module.exports = config;
