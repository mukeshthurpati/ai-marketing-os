import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import * as bcrypt from 'bcryptjs';
import { v4 as uuid } from 'uuid';
import dayjs from 'dayjs';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { SystemRole, PlanTier } from '@prisma/client';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
    private config: ConfigService,
    private events: EventEmitter2,
  ) {}

  async register(dto: RegisterDto, ipAddress?: string) {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email.toLowerCase() } });
    if (existing) throw new ConflictException('Email already registered');

    const slug = dto.workspaceSlug ?? this.generateSlug(dto.workspaceName);
    const slugExists = await this.prisma.tenant.findUnique({ where: { slug } });
    if (slugExists) throw new ConflictException('Workspace URL already taken. Please choose another.');

    const passwordHash = await bcrypt.hash(dto.password, 12);

    const result = await this.prisma.$transaction(async (tx) => {
      // Create tenant
      const tenant = await tx.tenant.create({
        data: {
          name: dto.workspaceName,
          slug,
          status: 'TRIAL',
          plan: PlanTier.FREE_TRIAL,
          profile: {
            create: {
              companyName: dto.workspaceName,
              defaultLanguage: dto.language ?? 'hi',
            },
          },
          languageSetting: {
            create: {
              defaultLanguage: dto.language ?? 'hi',
              supportedLanguages: ['en', 'hi'],
              subtitleEnabled: true,
            },
          },
        },
      });

      // Create user
      const user = await tx.user.create({
        data: {
          email: dto.email.toLowerCase(),
          passwordHash,
          emailVerified: false,
          status: 'ACTIVE',
          systemRole: SystemRole.TENANT_OWNER,
          profile: {
            create: {
              firstName: dto.firstName,
              lastName: dto.lastName,
              languagePreference: dto.language ?? 'hi',
              onboardingCompleted: false,
            },
          },
        },
      });

      // Make user the tenant owner
      await tx.tenantMember.create({
        data: {
          tenantId: tenant.id,
          userId: user.id,
          role: SystemRole.TENANT_OWNER,
        },
      });

      // Initialize credit balance with free trial credits
      const freeCredits = this.config.get<number>('plans.freeTrialCredits') ?? 50;
      await tx.creditBalance.create({
        data: {
          tenantId: tenant.id,
          total: freeCredits,
          reserved: 0,
          available: freeCredits,
          lifetimeUsed: 0,
        },
      });
      await tx.creditTransaction.create({
        data: {
          tenantId: tenant.id,
          userId: user.id,
          type: 'SUBSCRIPTION_RENEWAL',
          amount: freeCredits,
          balanceAfter: freeCredits,
          description: 'Free trial credits',
        },
      });

      // Seed default brand voice
      await tx.brandVoice.create({
        data: {
          tenantId: tenant.id,
          name: 'Default Brand Voice',
          languagePreference: dto.language ?? 'hi',
          isDefault: true,
          formalityLevel: 3,
          emojiUsage: false,
        },
      });

      // Log security event
      await tx.securityLog.create({
        data: {
          tenantId: tenant.id,
          userId: user.id,
          event: 'register',
          severity: 'INFO',
          details: { email: user.email, ip: ipAddress },
          ipAddress,
        },
      });

      return { user, tenant };
    });

    this.events.emit('user.registered', { user: result.user, tenant: result.tenant });

    const tokens = await this.generateTokens(result.user.id, result.user.email, result.user.systemRole);

    return {
      user: this.sanitizeUser(result.user),
      tenant: { id: result.tenant.id, name: result.tenant.name, slug: result.tenant.slug },
      ...tokens,
    };
  }

  async login(dto: LoginDto, ipAddress?: string) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
      include: {
        tenantMemberships: {
          include: { tenant: { select: { id: true, name: true, slug: true, status: true } } },
          where: { isActive: true },
          take: 1,
        },
      },
    });

    if (!user || !user.passwordHash) {
      await this.logFailedLogin(dto.email, ipAddress);
      throw new UnauthorizedException('Invalid email or password');
    }

    const passwordValid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!passwordValid) {
      await this.logFailedLogin(dto.email, ipAddress, user.id);
      throw new UnauthorizedException('Invalid email or password');
    }

    if (user.status === 'SUSPENDED') {
      throw new UnauthorizedException('Your account has been suspended. Contact support.');
    }
    if (user.status === 'INACTIVE') {
      throw new UnauthorizedException('Your account is inactive. Contact support.');
    }

    // Update last login
    await this.prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    await this.prisma.securityLog.create({
      data: {
        userId: user.id,
        tenantId: user.tenantMemberships[0]?.tenant.id,
        event: 'login',
        severity: 'INFO',
        details: { email: user.email },
        ipAddress,
      },
    });

    const tokens = await this.generateTokens(user.id, user.email, user.systemRole);
    const defaultTenant = user.tenantMemberships[0]?.tenant ?? null;

    return {
      user: this.sanitizeUser(user),
      tenant: defaultTenant,
      tenants: user.tenantMemberships.map((m) => m.tenant),
      ...tokens,
    };
  }

  async refreshToken(refreshTokenValue: string) {
    const storedToken = await this.prisma.refreshToken.findUnique({
      where: { token: refreshTokenValue },
      include: { user: true },
    });

    if (!storedToken || storedToken.isRevoked || dayjs().isAfter(storedToken.expiresAt)) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    // Rotate refresh token
    await this.prisma.refreshToken.update({ where: { id: storedToken.id }, data: { isRevoked: true } });

    return this.generateTokens(storedToken.user.id, storedToken.user.email, storedToken.user.systemRole);
  }

  async logout(userId: string, refreshTokenValue?: string) {
    if (refreshTokenValue) {
      await this.prisma.refreshToken.updateMany({
        where: { userId, token: refreshTokenValue },
        data: { isRevoked: true },
      });
    } else {
      // Revoke all tokens for user
      await this.prisma.refreshToken.updateMany({
        where: { userId },
        data: { isRevoked: true },
      });
    }
  }

  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        tenantMemberships: {
          include: { tenant: { select: { id: true, name: true, slug: true, plan: true, status: true } } },
          where: { isActive: true },
        },
      },
    });
    if (!user) throw new UnauthorizedException('User not found');
    return { user: this.sanitizeUser(user), tenants: user.tenantMemberships.map((m) => ({ ...m.tenant, role: m.role })) };
  }

  private async generateTokens(userId: string, email: string, systemRole: any) {
    const payload = { sub: userId, email, systemRole };

    const [accessToken, refreshTokenValue] = await Promise.all([
      this.jwt.signAsync(payload, {
        secret: this.config.get<string>('jwt.secret'),
        expiresIn: this.config.get<string>('jwt.expiresIn'),
      }),
      this.jwt.signAsync(payload, {
        secret: this.config.get<string>('jwt.refreshSecret'),
        expiresIn: this.config.get<string>('jwt.refreshExpiresIn'),
      }),
    ]);

    const expiresAt = dayjs().add(7, 'day').toDate();
    await this.prisma.refreshToken.create({
      data: { userId, token: refreshTokenValue, expiresAt },
    });

    return {
      accessToken,
      refreshToken: refreshTokenValue,
      expiresIn: this.config.get<string>('jwt.expiresIn'),
    };
  }

  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 30) + '-' + uuid().slice(0, 6);
  }

  private sanitizeUser(user: any) {
    const { passwordHash, ...safe } = user;
    return safe;
  }

  private async logFailedLogin(email: string, ipAddress?: string, userId?: string) {
    await this.prisma.securityLog.create({
      data: {
        userId,
        event: 'failed_login',
        severity: 'WARN',
        details: { email, ip: ipAddress },
        ipAddress,
      },
    }).catch(() => {});
  }
}
