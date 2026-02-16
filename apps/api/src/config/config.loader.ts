import * as fs from 'fs';
import * as path from 'path';

export interface AppConfig {
  port: number;
  databasePath: string;
  jwtSecret: string;
  jwtExpiresIn: string;
  corsEnabled: boolean;
  globalPrefix: string;
}

function loadJsonIfExists(filePath: string): Record<string, unknown> | null {
  if (!fs.existsSync(filePath)) {
    return null;
  }
  const content = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(content) as Record<string, unknown>;
}

function getConfigDir(): string {
  if (process.env.CONFIG_PATH) {
    return process.env.CONFIG_PATH;
  }
  // When built: __dirname is dist/apps/api, config is copied to dist/apps/api/config
  const builtPath = path.join(__dirname, 'config');
  if (fs.existsSync(builtPath)) {
    return builtPath;
  }
  // Dev: running from workspace root
  return path.join(process.cwd(), 'apps', 'api', 'config');
}

/**
 * Loads config from config/default.json and optional config/{NODE_ENV}.json.
 * Environment variables override file values (12-factor compatibility).
 * Env mapping: PORT, DATABASE_PATH, JWT_SECRET, JWT_EXPIRES_IN, CORS_ENABLED, GLOBAL_PREFIX
 */
export function loadConfig(): AppConfig {
  const configDir = getConfigDir();
  const env = process.env.NODE_ENV || 'development';

  const defaultConfig = loadJsonIfExists(path.join(configDir, 'default.json')) || {};
  const envConfig = loadJsonIfExists(path.join(configDir, `${env}.json`)) || {};

  const merged = { ...defaultConfig, ...envConfig } as Record<string, unknown>;

  const jwtSecret = process.env.JWT_SECRET ?? merged.jwtSecret;
  if (jwtSecret === undefined || jwtSecret === '') {
    throw new Error(
      'JWT_SECRET must be set. Set the JWT_SECRET environment variable or provide jwtSecret in config/default.json or config/{NODE_ENV}.json.'
    );
  }

  const config: AppConfig & Record<string, unknown> = {
    port: Number(process.env.PORT ?? merged.port ?? 3000),
    databasePath: (process.env.DATABASE_PATH ?? merged.databasePath ?? './data/sqlite.db') as string,
    jwtSecret: jwtSecret as string,
    jwtExpiresIn: (process.env.JWT_EXPIRES_IN ?? merged.jwtExpiresIn ?? '7d') as string,
    corsEnabled: process.env.CORS_ENABLED !== 'false' && merged.corsEnabled !== false,
    globalPrefix: (process.env.GLOBAL_PREFIX ?? merged.globalPrefix ?? 'api') as string,
  };
  // Expose env-style keys for backward compatibility (ConfigService.get('JWT_SECRET'))
  config.JWT_SECRET = config.jwtSecret;
  config.JWT_EXPIRES_IN = config.jwtExpiresIn;
  config.DATABASE_PATH = config.databasePath;
  config.PORT = String(config.port);

  return config as AppConfig;
}
