import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AIProviderRegistry } from '../ai-provider/ai-provider.registry';

@Injectable()
export class BrandVoiceService {
  constructor(
    private prisma: PrismaService,
    private aiRegistry: AIProviderRegistry,
  ) {}

  async findAll(tenantId: string) {
    return this.prisma.brandVoice.findMany({
      where: { tenantId },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
    });
  }

  async create(tenantId: string, data: any) {
    return this.prisma.brandVoice.create({
      data: {
        tenantId,
        name: data.name,
        tone: data.tone,
        voiceType: data.voiceType,
        languagePreference: data.languagePreference ?? 'hi',
        formalityLevel: data.formalityLevel ?? 5,
        emojiUsage: data.emojiUsage ?? false,
        vocabulary: data.vocabulary ?? data.keywords ?? [],
        bannedWords: data.bannedWords ?? data.avoidWords ?? [],
        sampleContent: data.sampleContent,
        isDefault: false,
      },
    });
  }

  async update(tenantId: string, id: string, data: any) {
    const voice = await this.prisma.brandVoice.findFirst({ where: { id, tenantId } });
    if (!voice) throw new NotFoundException('Brand voice not found');
    return this.prisma.brandVoice.update({ where: { id }, data });
  }

  async delete(tenantId: string, id: string) {
    const voice = await this.prisma.brandVoice.findFirst({ where: { id, tenantId } });
    if (!voice) throw new NotFoundException('Brand voice not found');
    if (voice.isDefault) throw new Error('Cannot delete default brand voice');
    await this.prisma.brandVoice.delete({ where: { id } });
  }

  async generateContent(tenantId: string, voiceId: string, contentType: string, topic: string) {
    const voice = await this.prisma.brandVoice.findFirst({ where: { id: voiceId, tenantId } });
    if (!voice) throw new NotFoundException('Brand voice not found');

    const llmProvider = this.aiRegistry.getLLMProvider();

    const content = await llmProvider.generateCaption(contentType, topic, voice.languagePreference);

    await this.prisma.aIGeneratedContent.create({
      data: {
        tenantId,
        userId: 'system',
        brandVoiceId: voiceId,
        type: contentType,
        output: content,
        language: voice.languagePreference,
        isApproved: false,
      },
    }).catch(() => {});

    return { content };
  }
}
