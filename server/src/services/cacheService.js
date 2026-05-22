import { getRedis } from "../config/redis.js";

const DEFAULT_TTL = 300;

class CacheService {
  get client() {
    return getRedis();
  }

  _isReady() {
    const redis = this.client;
    return redis && redis.status === "ready";
  }

  async get(key) {
    if (!this._isReady()) return null;
    const redis = this.client;
    try {
      const raw = await redis.get(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  async set(key, value, ttlSeconds = DEFAULT_TTL) {
    if (!this._isReady()) return;
    const redis = this.client;
    try {
      await redis.setex(key, ttlSeconds, JSON.stringify(value));
    } catch {
      /* cache miss acceptable */
    }
  }

  async del(key) {
    if (!this._isReady()) return;
    const redis = this.client;
    try {
      await redis.del(key);
    } catch {
      /* ignore */
    }
  }

  async delPattern(pattern) {
    if (!this._isReady()) return;
    const redis = this.client;
    try {
      const keys = await redis.keys(pattern);
      if (keys.length) await redis.del(...keys);
    } catch {
      /* ignore */
    }
  }

  meetingKey(id) {
    return `meeting:${id}`;
  }

  sessionKey(userId) {
    return `session:${userId}`;
  }

  teamMeetingsKey(teamId) {
    return `team:${teamId}:meetings`;
  }
}

export default new CacheService();
