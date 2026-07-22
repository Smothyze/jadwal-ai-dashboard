import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleDestroy {
  public readonly client: Redis;

  constructor(private config: ConfigService) {
    this.client = new Redis(this.config.get<string>('REDIS_URL', 'redis://localhost:6379'));
  }

  async onModuleDestroy() {
    await this.client.quit();
  }

  /** Store conversation state with TTL (default 10 minutes per PRD) */
  async setConversationState(whatsappNo: string, state: object, ttlSeconds = 600): Promise<void> {
    await this.client.setex(`conv:${whatsappNo}`, ttlSeconds, JSON.stringify(state));
  }

  /** Get conversation state */
  async getConversationState(whatsappNo: string): Promise<object | null> {
    const data = await this.client.get(`conv:${whatsappNo}`);
    return data ? JSON.parse(data) : null;
  }

  /** Clear conversation state */
  async clearConversationState(whatsappNo: string): Promise<void> {
    await this.client.del(`conv:${whatsappNo}`);
  }
}
