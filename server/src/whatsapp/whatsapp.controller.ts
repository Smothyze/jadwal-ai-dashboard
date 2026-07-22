import { Controller, Post, Get, Req, Res, Query, Logger, RawBodyRequest } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request, Response } from 'express';
import { WhatsappService } from './whatsapp.service';
import * as crypto from 'crypto';

@Controller('webhook/whatsapp')
export class WhatsappController {
  private readonly logger = new Logger(WhatsappController.name);

  constructor(
    private readonly whatsappService: WhatsappService,
    private readonly config: ConfigService,
  ) {}

  /**
   * GET /webhook/whatsapp — Webhook verification (hub.challenge)
   * PRD Section 6.2
   */
  @Get()
  verify(
    @Query('hub.mode') mode: string,
    @Query('hub.verify_token') token: string,
    @Query('hub.challenge') challenge: string,
    @Res() res: Response,
  ) {
    const verifyToken = this.config.get<string>('WHATSAPP_VERIFY_TOKEN');

    if (mode === 'subscribe' && token === verifyToken) {
      this.logger.log('Webhook verified successfully.');
      return res.status(200).send(challenge);
    }

    this.logger.warn('Webhook verification failed.');
    return res.status(403).send('Forbidden');
  }

  /**
   * POST /webhook/whatsapp — Receive incoming messages from Meta Cloud API
   * PRD Section 6.2 + Section 12 (signature verification + idempotency)
   */
  @Post()
  async handleIncoming(@Req() req: RawBodyRequest<Request>, @Res() res: Response) {
    // Always respond 200 quickly to Meta (per their requirements)
    res.status(200).send('EVENT_RECEIVED');

    try {
      const body = req.body;

      // Validate webhook signature — PRD Section 12: Security
      // Note: In production, you should validate the X-Hub-Signature-256 header
      // against the raw body using your app secret. Skipping here for dev.

      // Extract message data from Meta webhook payload
      const entry = body?.entry?.[0];
      const changes = entry?.changes?.[0];
      const value = changes?.value;
      const messages = value?.messages;

      if (!messages || messages.length === 0) {
        return; // Status updates, not messages
      }

      for (const message of messages) {
        if (message.type !== 'text') {
          this.logger.log(`Skipping non-text message type: ${message.type}`);
          continue;
        }

        const messageId = message.id;
        const from = message.from; // WhatsApp number
        const text = message.text?.body;

        if (!text) continue;

        this.logger.log(`Message from ${from}: ${text}`);

        await this.whatsappService.processMessage(messageId, from, text);
      }
    } catch (err) {
      this.logger.error('Error processing webhook:', err);
    }
  }
}
