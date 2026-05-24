import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // ─── Plans ───────────────────────────────────────────────────────────────
  const plans = await Promise.all([
    prisma.plan.upsert({
      where: { tier: 'FREE_TRIAL' },
      update: {},
      create: {
        tier: 'FREE_TRIAL',
        name: 'Free Trial',
        description: 'Get started with AI Marketing OS. No credit card required.',
        monthlyCredits: 50,
        rolloverCredits: false,
        maxVideoLength: 1,
        maxTeamMembers: 1,
        maxProjects: 5,
        maxStorageGB: 1,
        hasWatermark: true,
        hasBulkGeneration: false,
        hasCustomAvatars: false,
        hasAPIAccess: false,
        hasPriorityQueue: false,
        hasCRM: false,
        hasAdvancedAnalytics: false,
        hasWhiteLabel: false,
        priceMonthlyINR: 0,
        priceYearlyINR: 0,
        features: {
          avatarVideos: true,
          voiceover: true,
          thumbnails: true,
          languages: ['hi', 'en'],
          socialPlatforms: ['instagram', 'facebook'],
        },
        isActive: true,
        sortOrder: 0,
      },
    }),
    prisma.plan.upsert({
      where: { tier: 'STARTER' },
      update: {},
      create: {
        tier: 'STARTER',
        name: 'Starter',
        description: 'Perfect for solo creators and small businesses.',
        monthlyCredits: 500,
        rolloverCredits: false,
        maxVideoLength: 3,
        maxTeamMembers: 3,
        maxProjects: 50,
        maxStorageGB: 10,
        hasWatermark: false,
        hasBulkGeneration: false,
        hasCustomAvatars: false,
        hasAPIAccess: false,
        hasPriorityQueue: false,
        hasCRM: false,
        hasAdvancedAnalytics: false,
        hasWhiteLabel: false,
        priceMonthlyINR: 1999,
        priceYearlyINR: 19190,
        features: {
          avatarVideos: true,
          voiceover: true,
          thumbnails: true,
          reels: true,
          languages: ['hi', 'en', 'ta', 'te', 'mr', 'bn'],
          socialPlatforms: ['instagram', 'facebook', 'youtube', 'linkedin'],
          socialScheduler: true,
        },
        isActive: true,
        sortOrder: 1,
      },
    }),
    prisma.plan.upsert({
      where: { tier: 'CREATOR' },
      update: {},
      create: {
        tier: 'CREATOR',
        name: 'Creator',
        description: 'For serious creators and growing brands.',
        monthlyCredits: 2000,
        rolloverCredits: true,
        maxVideoLength: 5,
        maxTeamMembers: 5,
        maxProjects: 200,
        maxStorageGB: 50,
        hasWatermark: false,
        hasBulkGeneration: false,
        hasCustomAvatars: true,
        hasAPIAccess: false,
        hasPriorityQueue: false,
        hasCRM: true,
        hasAdvancedAnalytics: false,
        hasWhiteLabel: false,
        priceMonthlyINR: 4999,
        priceYearlyINR: 47990,
        features: {
          avatarVideos: true,
          voiceover: true,
          thumbnails: true,
          reels: true,
          dubbing: true,
          captions: true,
          brandKit: true,
          brandVoice: true,
          languages: 'all',
          socialPlatforms: 'all',
          socialScheduler: true,
          approvalWorkflow: true,
          crm: true,
        },
        isActive: true,
        sortOrder: 2,
      },
    }),
    prisma.plan.upsert({
      where: { tier: 'BUSINESS' },
      update: {},
      create: {
        tier: 'BUSINESS',
        name: 'Business',
        description: 'For teams and businesses that need more power.',
        monthlyCredits: 5000,
        rolloverCredits: true,
        maxVideoLength: 10,
        maxTeamMembers: 15,
        maxProjects: -1,
        maxStorageGB: 200,
        hasWatermark: false,
        hasBulkGeneration: true,
        hasCustomAvatars: true,
        hasAPIAccess: true,
        hasPriorityQueue: true,
        hasCRM: true,
        hasAdvancedAnalytics: true,
        hasWhiteLabel: false,
        priceMonthlyINR: 9999,
        priceYearlyINR: 95990,
        features: {
          avatarVideos: true,
          voiceover: true,
          thumbnails: true,
          reels: true,
          dubbing: true,
          captions: true,
          lipSync: true,
          brandKit: true,
          brandVoice: true,
          bulkGeneration: true,
          apiAccess: true,
          priorityQueue: true,
          languages: 'all',
          socialPlatforms: 'all',
          socialScheduler: true,
          approvalWorkflow: true,
          crm: true,
          advancedAnalytics: true,
        },
        isActive: true,
        sortOrder: 3,
      },
    }),
    prisma.plan.upsert({
      where: { tier: 'AGENCY' },
      update: {},
      create: {
        tier: 'AGENCY',
        name: 'Agency',
        description: 'For marketing agencies managing multiple brands.',
        monthlyCredits: 15000,
        rolloverCredits: true,
        maxVideoLength: 15,
        maxTeamMembers: 50,
        maxProjects: -1,
        maxStorageGB: 1000,
        hasWatermark: false,
        hasBulkGeneration: true,
        hasCustomAvatars: true,
        hasAPIAccess: true,
        hasPriorityQueue: true,
        hasCRM: true,
        hasAdvancedAnalytics: true,
        hasWhiteLabel: true,
        priceMonthlyINR: 24999,
        priceYearlyINR: 239990,
        features: {
          everything: true,
          whiteLabel: true,
          multiWorkspace: true,
          dedicatedSupport: true,
        },
        isActive: true,
        sortOrder: 4,
      },
    }),
    prisma.plan.upsert({
      where: { tier: 'ENTERPRISE' },
      update: {},
      create: {
        tier: 'ENTERPRISE',
        name: 'Enterprise',
        description: 'Custom solutions for large organizations.',
        monthlyCredits: 50000,
        rolloverCredits: true,
        maxVideoLength: 30,
        maxTeamMembers: -1,
        maxProjects: -1,
        maxStorageGB: -1,
        hasWatermark: false,
        hasBulkGeneration: true,
        hasCustomAvatars: true,
        hasAPIAccess: true,
        hasPriorityQueue: true,
        hasCRM: true,
        hasAdvancedAnalytics: true,
        hasWhiteLabel: true,
        priceMonthlyINR: 99999,
        priceYearlyINR: 959990,
        features: {
          everything: true,
          customIntegrations: true,
          dedicatedInfrastructure: true,
          sla: true,
          customAI: true,
        },
        isActive: true,
        sortOrder: 5,
      },
    }),
  ]);
  console.log(`✅ Seeded ${plans.length} plans`);

  // ─── Super Admin ──────────────────────────────────────────────────────────
  const superAdminEmail = process.env.SUPER_ADMIN_EMAIL || 'admin@aimarketingos.com';
  const superAdminPassword = process.env.SUPER_ADMIN_PASSWORD || 'Admin@123456';

  const existingAdmin = await prisma.user.findUnique({ where: { email: superAdminEmail } });
  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash(superAdminPassword, 12);
    await prisma.user.create({
      data: {
        email: superAdminEmail,
        passwordHash: hashedPassword,
        systemRole: 'SUPER_ADMIN',
        status: 'ACTIVE',
        emailVerified: true,
        profile: {
          create: {
            firstName: 'Super',
            lastName: 'Admin',
            displayName: 'Super Admin',
            languagePreference: 'en',
            timezone: 'Asia/Kolkata',
          },
        },
      },
    });
    console.log(`✅ Super admin created: ${superAdminEmail}`);
  }

  // ─── Demo Tenant + User ───────────────────────────────────────────────────
  const demoEmail = 'demo@aimarketingos.com';
  const demoExisting = await prisma.user.findUnique({ where: { email: demoEmail } });

  if (!demoExisting) {
    const freePlan = plans.find((p) => p.tier === 'FREE_TRIAL')!;
    const hashedPassword = await bcrypt.hash('Demo@123456', 12);

    const demoTenant = await prisma.tenant.create({
      data: {
        slug: 'demo-company',
        name: 'Demo Company',
        status: 'ACTIVE',
        planTier: 'FREE_TRIAL',
        profile: {
          create: {
            companyName: 'Demo Company',
            defaultLanguage: 'hi',
            timezone: 'Asia/Kolkata',
          },
        },
      },
    });

    const demoUser = await prisma.user.create({
      data: {
        email: demoEmail,
        passwordHash: hashedPassword,
        systemRole: 'USER',
        status: 'ACTIVE',
        emailVerified: true,
        profile: {
          create: {
            firstName: 'Demo',
            lastName: 'User',
            displayName: 'Demo User',
            languagePreference: 'hi',
            timezone: 'Asia/Kolkata',
          },
        },
      },
    });

    await prisma.tenantMember.create({
      data: {
        tenantId: demoTenant.id,
        userId: demoUser.id,
        role: 'TENANT_OWNER',
        isDefault: true,
        joinedAt: new Date(),
      },
    });

    await prisma.creditBalance.create({
      data: {
        tenantId: demoTenant.id,
        total: freePlan.monthlyCredits,
        available: freePlan.monthlyCredits,
        reserved: 0,
        lifetimeUsed: 0,
      },
    });

    await prisma.brandVoice.create({
      data: {
        tenantId: demoTenant.id,
        name: 'Default Brand Voice',
        languagePreference: 'hi',
        isDefault: true,
        formalityLevel: 5,
        emojiUsage: false,
      },
    });

    console.log(`✅ Demo tenant and user created: ${demoEmail}`);
  }

  // ─── Avatars ──────────────────────────────────────────────────────────────
  const avatars = [
    { name: 'Priya (Hindi)', gender: 'female', languages: ['hi', 'en'], style: 'professional', provider: 'MOCK' },
    { name: 'Arjun (Hindi)', gender: 'male', languages: ['hi', 'en'], style: 'professional', provider: 'MOCK' },
    { name: 'Kavya (Tamil)', gender: 'female', languages: ['ta', 'en'], style: 'casual', provider: 'MOCK' },
    { name: 'Vikram (Tamil)', gender: 'male', languages: ['ta', 'en'], style: 'professional', provider: 'MOCK' },
    { name: 'Lakshmi (Telugu)', gender: 'female', languages: ['te', 'en'], style: 'professional', provider: 'MOCK' },
    { name: 'Ravi (Telugu)', gender: 'male', languages: ['te', 'en'], style: 'casual', provider: 'MOCK' },
    { name: 'Ananya (Kannada)', gender: 'female', languages: ['kn', 'en'], style: 'casual', provider: 'MOCK' },
    { name: 'Suresh (Kannada)', gender: 'male', languages: ['kn', 'en'], style: 'professional', provider: 'MOCK' },
    { name: 'Aisha (English)', gender: 'female', languages: ['en'], style: 'professional', provider: 'MOCK' },
    { name: 'Raj (English)', gender: 'male', languages: ['en', 'hi'], style: 'casual', provider: 'MOCK' },
  ];

  for (const avatar of avatars) {
    await prisma.avatar.upsert({
      where: { name: avatar.name },
      update: {},
      create: {
        ...avatar,
        isPublic: true,
        isCustom: false,
        isPremium: false,
        thumbnailUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(avatar.name)}&background=6366f1&color=fff`,
        providerAvatarId: `mock_${avatar.name.toLowerCase().replace(/\s+/g, '_')}`,
        status: 'ACTIVE',
      },
    });
  }
  console.log(`✅ Seeded ${avatars.length} avatars`);

  // ─── Voices ───────────────────────────────────────────────────────────────
  const voices = [
    { name: 'Priya - Natural Hindi', language: 'hi', gender: 'female', style: 'natural', accent: 'delhi' },
    { name: 'Arjun - Deep Hindi', language: 'hi', gender: 'male', style: 'deep', accent: 'mumbai' },
    { name: 'Kavya - Tamil Natural', language: 'ta', gender: 'female', style: 'natural', accent: null },
    { name: 'Ravi - Tamil Authoritative', language: 'ta', gender: 'male', style: 'authoritative', accent: null },
    { name: 'Lakshmi - Telugu Warm', language: 'te', gender: 'female', style: 'warm', accent: null },
    { name: 'Vikram - Telugu Clear', language: 'te', gender: 'male', style: 'clear', accent: null },
    { name: 'Aisha - English Professional', language: 'en', gender: 'female', style: 'professional', accent: 'indian' },
    { name: 'Raj - English Conversational', language: 'en', gender: 'male', style: 'conversational', accent: 'indian' },
    { name: 'Maya - Marathi', language: 'mr', gender: 'female', style: 'natural', accent: null },
    { name: 'Dev - Gujarati', language: 'gu', gender: 'male', style: 'natural', accent: null },
    { name: 'Neha - Bengali', language: 'bn', gender: 'female', style: 'natural', accent: null },
    { name: 'Hardik - Punjabi', language: 'pa', gender: 'male', style: 'energetic', accent: null },
  ];

  for (const voice of voices) {
    await prisma.voice.upsert({
      where: { name: voice.name },
      update: {},
      create: {
        ...voice,
        provider: 'MOCK',
        providerVoiceId: `mock_${voice.name.toLowerCase().replace(/[\s-]+/g, '_')}`,
        isPublic: true,
        isCustom: false,
        isCloned: false,
        status: 'ACTIVE',
      },
    });
  }
  console.log(`✅ Seeded ${voices.length} voices`);

  // ─── FAQ Categories & FAQs ────────────────────────────────────────────────
  const faqCategories = [
    {
      name: 'Getting Started',
      slug: 'getting-started',
      sortOrder: 0,
      faqs: [
        { question: 'How do I create my first AI video?', answer: 'Go to Create → select your video type → fill in the details → generate! It takes about 1-3 minutes.', sortOrder: 0 },
        { question: 'What are credits?', answer: 'Credits are used to generate AI content. Different types of content use different amounts. You get 50 free credits on signup.', sortOrder: 1 },
        { question: 'What languages are supported?', answer: 'We support 13+ Indian languages including Hindi, Tamil, Telugu, Kannada, Malayalam, Marathi, Gujarati, Bengali, Punjabi, and more. English is also supported.', sortOrder: 2 },
      ],
    },
    {
      name: 'Credits & Billing',
      slug: 'credits-billing',
      sortOrder: 1,
      faqs: [
        { question: 'What happens if I run out of credits?', answer: 'You can upgrade your plan or purchase additional credits. Existing projects are not affected.', sortOrder: 0 },
        { question: 'Are credits refunded if generation fails?', answer: 'Yes! If a video generation fails, your credits are automatically refunded within a few seconds.', sortOrder: 1 },
        { question: 'Can I roll over unused credits?', answer: 'Credits roll over on Creator plan and above. Free Trial and Starter credits expire monthly.', sortOrder: 2 },
      ],
    },
    {
      name: 'Video Generation',
      slug: 'video-generation',
      sortOrder: 2,
      faqs: [
        { question: 'How long does video generation take?', answer: 'Most videos are ready within 1-3 minutes. Complex videos with lip sync may take up to 5 minutes.', sortOrder: 0 },
        { question: 'What aspect ratios are available?', answer: 'We support 9:16 (Vertical/Reels), 16:9 (Landscape/YouTube), and 1:1 (Square/Instagram).', sortOrder: 1 },
        { question: 'Can I use my own avatar?', answer: 'Custom avatars are available on Creator plan and above. Your avatar is trained with your consent and stored securely.', sortOrder: 2 },
      ],
    },
  ];

  for (const category of faqCategories) {
    const { faqs, ...catData } = category;
    const cat = await prisma.fAQCategory.upsert({
      where: { slug: catData.slug },
      update: {},
      create: { ...catData, isActive: true },
    });

    for (const faq of faqs) {
      await prisma.fAQ.upsert({
        where: { categoryId_question: { categoryId: cat.id, question: faq.question } },
        update: {},
        create: { ...faq, categoryId: cat.id, isActive: true },
      });
    }
  }
  console.log(`✅ Seeded FAQ categories and questions`);

  console.log('\n✨ Database seeded successfully!');
  console.log('\nDefault accounts:');
  console.log(`  Super Admin: ${superAdminEmail} / ${existingAdmin ? '[existing]' : superAdminPassword}`);
  console.log('  Demo User: demo@aimarketingos.com / Demo@123456');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
