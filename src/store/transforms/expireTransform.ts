import { createTransform } from 'redux-persist';

interface ExpireTransformConfig<T> {
  expireSeconds: number;
  expiredState: T;
  persistedAtKey?: string;
}

export function createExpireTransform<T extends Record<string, any>>(
  reducerKey: string,
  config: ExpireTransformConfig<T>
) {
  const { expireSeconds, expiredState, persistedAtKey = '__persisted_at' } = config;

  return createTransform<any, any>(
    // inbound: attach timestamp when saving to storage
    (inboundState: T) => {
      if (!inboundState || typeof inboundState !== 'object') {
        return inboundState;
      }
      return {
        ...inboundState,
        [persistedAtKey]: Date.now(),
      };
    },
    // outbound: reset to expiredState if older than expireSeconds
    (outboundState: T & Record<string, unknown>) => {
      if (!outboundState || typeof outboundState !== 'object') {
        return outboundState;
      }

      const persistedAt = outboundState[persistedAtKey];
      if (typeof persistedAt === 'number' && Date.now() - persistedAt > expireSeconds * 1000) {
        return expiredState;
      }

      const { [persistedAtKey]: _removed, ...rest } = outboundState;
      return rest as T;
    },
    { whitelist: [reducerKey] }
  );
}
