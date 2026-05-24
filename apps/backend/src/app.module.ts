import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { ScheduleModule } from '@nestjs/schedule';
import { BullModule } from '@nestjs/bullmq';

import configuration from './config/configuration';
import { PrismaModule } from './prisma/prisma.module';
import { QueueModule } from './queue/queue.module';

// Feature Modules
import { AuthModule } from './modules/auth/auth.module';
import { TenantModule } from './modules/tenant/tenant.module';
import { UserModule } from './modules/user/user.module';
import { PlanModule } from './modules/plan/plan.module';
import { SubscriptionModule } from './modules/subscription/subscription.module';
import { PaymentModule } from './modules/payment/payment.module';
import { CreditModule } from './modules/credit/credit.module';
import { VideoProjectModule } from './modules/video-project/video-project.module';
import { VideoJobModule } from './modules/video-job/video-job.module';
import { AIProviderModule } from './modules/ai-provider/ai-provider.module';
import { WebhookModule } from './modules/webhook/webhook.module';
import { StorageModule } from './modules/storage/storage.module';
import { TemplateModule } from './modules/template/template.module';
import { AssetModule } from './modules/asset/asset.module';
import { BrandKitModule } from './modules/brand-kit/brand-kit.module';
import { BrandVoiceModule } from './modules/brand-voice/brand-voice.module';
import { IntegrationModule } from './modules/integration/integration.module';
import { SocialModule } from './modules/social/social.module';
import { CampaignModule } from './modules/campaign/campaign.module';
import { CRMModule } from './modules/crm/crm.module';
import { AutomationModule } from './modules/automation/automation.module';
import { AdminModule } from './modules/admin/admin.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { NotificationModule } from './modules/notification/notification.module';
import { SupportModule } from './modules/support/support.module';

@Module({
  imports: [
    // Core config
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      cache: true,
    }),

    // Rate limiting: 100 req per 60s per IP globally
    ThrottlerModule.forRoot([{
      ttl: 60000,
      limit: 100,
    }]),

    // Event bus for cross-module communication
    EventEmitterModule.forRoot({ wildcard: true }),

    // Cron jobs
    ScheduleModule.forRoot(),

    // Redis queue root config
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        connection: {
          host: config.get<string>('redis.host'),
          port: config.get<number>('redis.port'),
          password: config.get<string>('redis.password'),
          tls: config.get<boolean>('redis.tls') ? {} : undefined,
        },
        defaultJobOptions: {
          removeOnComplete: 1000,
          removeOnFail: 5000,
          attempts: config.get<number>('queue.maxRetries'),
          backoff: { type: 'exponential', delay: 2000 },
        },
      }),
    }),

    // Infrastructure
    PrismaModule,
    QueueModule,
    StorageModule,
    NotificationModule,

    // Core platform
    AuthModule,
    TenantModule,
    UserModule,
    PlanModule,
    SubscriptionModule,
    PaymentModule,
    CreditModule,

    // Video
    VideoProjectModule,
    VideoJobModule,
    AIProviderModule,
    WebhookModule,
    TemplateModule,
    AssetModule,
    BrandKitModule,

    // Marketing OS
    BrandVoiceModule,
    IntegrationModule,
    SocialModule,
    CampaignModule,
    CRMModule,
    AutomationModule,

    // Platform-wide
    AdminModule,
    AnalyticsModule,
    SupportModule,
  ],
})
export class AppModule {}
