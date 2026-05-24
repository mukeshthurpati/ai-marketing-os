export default () => ({
  app: {
    name: process.env.APP_NAME ?? 'AI Marketing OS',
    url: process.env.APP_URL ?? 'http://localhost:3000',
    apiUrl: process.env.API_URL ?? 'http://localhost:3001',
    port: parseInt(process.env.PORT ?? '3001', 10),
    env: process.env.NODE_ENV ?? 'development',
  },
  jwt: {
    secret: process.env.JWT_SECRET ?? 'fallback-secret-change-in-production',
    refreshSecret: process.env.JWT_REFRESH_SECRET ?? 'fallback-refresh-secret',
    expiresIn: process.env.JWT_EXPIRES_IN ?? '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN ?? '7d',
  },
  database: {
    url: process.env.DATABASE_URL,
  },
  redis: {
    host: process.env.REDIS_HOST ?? 'localhost',
    port: parseInt(process.env.REDIS_PORT ?? '6379', 10),
    password: process.env.REDIS_PASSWORD,
    tls: process.env.REDIS_TLS === 'true',
  },
  storage: {
    provider: process.env.STORAGE_PROVIDER ?? 's3',
    aws: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      region: process.env.AWS_REGION ?? 'ap-south-1',
      bucket: process.env.AWS_BUCKET_NAME,
    },
    r2: {
      accountId: process.env.R2_ACCOUNT_ID,
      accessKeyId: process.env.R2_ACCESS_KEY_ID,
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
      bucket: process.env.R2_BUCKET_NAME,
    },
  },
  payments: {
    razorpay: {
      keyId: process.env.RAZORPAY_KEY_ID,
      keySecret: process.env.RAZORPAY_KEY_SECRET,
      webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET,
    },
    stripe: {
      secretKey: process.env.STRIPE_SECRET_KEY,
      webhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
    },
  },
  aiProviders: {
    heygen: { apiKey: process.env.HEYGEN_API_KEY },
    did: { apiKey: process.env.DID_API_KEY },
    tavus: { apiKey: process.env.TAVUS_API_KEY },
    elevenlabs: { apiKey: process.env.ELEVENLABS_API_KEY },
    openai: { apiKey: process.env.OPENAI_API_KEY },
    anthropic: { apiKey: process.env.ANTHROPIC_API_KEY },
    azureSpeech: {
      key: process.env.AZURE_SPEECH_KEY,
      region: process.env.AZURE_SPEECH_REGION,
    },
    runway: { apiKey: process.env.RUNWAY_API_KEY },
    deepgram: { apiKey: process.env.DEEPGRAM_API_KEY },
    stabilityAi: { apiKey: process.env.STABILITY_AI_KEY },
    useMock: process.env.ENABLE_MOCK_AI_PROVIDERS === 'true',
  },
  social: {
    instagram: {
      appId: process.env.INSTAGRAM_APP_ID,
      appSecret: process.env.INSTAGRAM_APP_SECRET,
    },
    facebook: {
      appId: process.env.FACEBOOK_APP_ID,
      appSecret: process.env.FACEBOOK_APP_SECRET,
    },
    linkedin: {
      clientId: process.env.LINKEDIN_CLIENT_ID,
      clientSecret: process.env.LINKEDIN_CLIENT_SECRET,
    },
    youtube: {
      clientId: process.env.YOUTUBE_CLIENT_ID,
      clientSecret: process.env.YOUTUBE_CLIENT_SECRET,
    },
    twitter: {
      clientId: process.env.TWITTER_CLIENT_ID,
      clientSecret: process.env.TWITTER_CLIENT_SECRET,
    },
    whatsapp: {
      token: process.env.WHATSAPP_BUSINESS_TOKEN,
      phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID,
    },
  },
  email: {
    host: process.env.SMTP_HOST ?? 'localhost',
    port: parseInt(process.env.SMTP_PORT ?? '1025', 10),
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
    from: process.env.SMTP_FROM ?? 'noreply@ai-marketing-os.com',
    sendgridKey: process.env.SENDGRID_API_KEY,
  },
  queue: {
    concurrencyVideo: parseInt(process.env.QUEUE_CONCURRENCY_VIDEO ?? '3', 10),
    concurrencyTranscription: parseInt(process.env.QUEUE_CONCURRENCY_TRANSCRIPTION ?? '10', 10),
    concurrencyThumbnail: parseInt(process.env.QUEUE_CONCURRENCY_THUMBNAIL ?? '10', 10),
    maxRetries: parseInt(process.env.QUEUE_MAX_RETRIES ?? '3', 10),
  },
  plans: {
    freeTrialCredits: parseInt(process.env.FREE_TRIAL_CREDITS ?? '50', 10),
    starterCredits: parseInt(process.env.STARTER_CREDITS ?? '500', 10),
    creatorCredits: parseInt(process.env.CREATOR_CREDITS ?? '2000', 10),
    businessCredits: parseInt(process.env.BUSINESS_CREDITS ?? '8000', 10),
    agencyCredits: parseInt(process.env.AGENCY_CREDITS ?? '25000', 10),
    enterpriseCredits: parseInt(process.env.ENTERPRISE_CREDITS ?? '100000', 10),
  },
  admin: {
    email: process.env.SUPER_ADMIN_EMAIL ?? 'admin@ai-marketing-os.com',
    password: process.env.SUPER_ADMIN_PASSWORD ?? 'change_this_password',
  },
  webhookSecret: process.env.WEBHOOK_SECRET ?? 'webhook-secret',
  features: {
    socialScheduling: process.env.ENABLE_SOCIAL_SCHEDULING === 'true',
    crm: process.env.ENABLE_CRM === 'true',
    whatsapp: process.env.ENABLE_WHATSAPP === 'true',
  },
});
