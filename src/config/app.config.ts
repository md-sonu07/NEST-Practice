export interface AppConfig {
  port: number;
  apiPrefix: string;
  nodeEnv: string;
}

export const getAppConfig = (): AppConfig => ({
  port: Number(process.env.PORT) || 3000,
  apiPrefix: process.env.API_PREFIX || 'api/v1',
  nodeEnv: process.env.NODE_ENV || 'development',
});
