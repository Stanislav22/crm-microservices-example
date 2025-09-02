import { Injectable } from '@nestjs/common';
import { CacheEntry } from '../types/notification.types';

@Injectable()
export class NotificationCacheService {
  private readonly cache = new Map<string, CacheEntry<any>>();
  private readonly DEFAULT_TTL = 5 * 60 * 1000; // 5 minutes

  set<T>(key: string, value: T, ttl: number = this.DEFAULT_TTL): void {
    this.cache.set(key, {
      data: value,
      timestamp: Date.now(),
    });

    if (ttl > 0) {
      setTimeout(() => this.delete(key), ttl);
    }
  }

  get<T>(key: string): T | null {
    const entry = this.cache.get(key);
    if (!entry) return null;

    const isExpired = Date.now() - entry.timestamp > this.DEFAULT_TTL;
    if (isExpired) {
      this.delete(key);
      return null;
    }

    return entry.data as T;
  }

  delete(key: string): void {
    this.cache.delete(key);
  }

  clear(): void {
    this.cache.clear();
  }

  getUserSettingsKey(userId: number): string {
    return `user_settings:${userId}`;
  }
}
