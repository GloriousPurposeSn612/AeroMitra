import { describe, it, expect } from 'vitest';
import { BoundedMemoryCache } from '../../server/lib/cache';

describe('BoundedMemoryCache', () => {
  it('stores and retrieves unexpired values', () => {
    const cache = new BoundedMemoryCache<string>(5, 5000);
    cache.set('key1', 'value1');

    const result = cache.get('key1');
    expect(result).not.toBeNull();
    expect(result?.data).toBe('value1');
    expect(result?.isStale).toBe(false);
  });

  it('flags stale entries after expiration', async () => {
    const cache = new BoundedMemoryCache<string>(5, 20); // 20ms TTL
    cache.set('key2', 'value2');

    await new Promise((r) => setTimeout(r, 30));
    const result = cache.get('key2');
    expect(result).not.toBeNull();
    expect(result?.isStale).toBe(true);
  });

  it('enforces maximum capacity eviction', () => {
    const cache = new BoundedMemoryCache<number>(2, 10000);
    cache.set('k1', 1);
    cache.set('k2', 2);
    cache.set('k3', 3); // should evict oldest k1

    expect(cache.size()).toBe(2);
    expect(cache.get('k1')).toBeNull();
    expect(cache.get('k2')?.data).toBe(2);
    expect(cache.get('k3')?.data).toBe(3);
  });
});
