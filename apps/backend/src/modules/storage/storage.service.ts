import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  HeadObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { v4 as uuid } from 'uuid';

@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);
  private readonly s3: S3Client;
  private readonly bucket: string;
  private readonly provider: string;

  constructor(private config: ConfigService) {
    this.provider = config.get<string>('storage.provider') ?? 's3';
    this.bucket = this.provider === 'r2'
      ? (config.get<string>('storage.r2.bucket') ?? '')
      : (config.get<string>('storage.aws.bucket') ?? '');

    const isR2 = this.provider === 'r2';
    const accountId = config.get<string>('storage.r2.accountId');

    this.s3 = new S3Client({
      region: isR2 ? 'auto' : (config.get<string>('storage.aws.region') ?? 'ap-south-1'),
      endpoint: isR2 ? `https://${accountId}.r2.cloudflarestorage.com` : undefined,
      credentials: {
        accessKeyId: isR2
          ? (config.get<string>('storage.r2.accessKeyId') ?? '')
          : (config.get<string>('storage.aws.accessKeyId') ?? ''),
        secretAccessKey: isR2
          ? (config.get<string>('storage.r2.secretAccessKey') ?? '')
          : (config.get<string>('storage.aws.secretAccessKey') ?? ''),
      },
    });
  }

  generateKey(tenantId: string, folder: string, filename: string): string {
    const ext = filename.split('.').pop();
    return `${tenantId}/${folder}/${uuid()}.${ext}`;
  }

  async uploadBuffer(
    key: string,
    buffer: Buffer,
    contentType: string,
    metadata?: Record<string, string>,
  ): Promise<string> {
    await this.s3.send(new PutObjectCommand({
      Bucket: this.bucket,
      Key: key,
      Body: buffer,
      ContentType: contentType,
      Metadata: metadata,
    }));

    return this.getPublicUrl(key);
  }

  async getSignedUploadUrl(key: string, contentType: string, expiresIn = 900): Promise<string> {
    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: key,
      ContentType: contentType,
    });
    return getSignedUrl(this.s3, command, { expiresIn });
  }

  async getSignedDownloadUrl(key: string, expiresIn = 3600): Promise<string> {
    const command = new GetObjectCommand({ Bucket: this.bucket, Key: key });
    return getSignedUrl(this.s3, command, { expiresIn });
  }

  async deleteFile(key: string): Promise<void> {
    await this.s3.send(new DeleteObjectCommand({ Bucket: this.bucket, Key: key }));
  }

  async fileExists(key: string): Promise<boolean> {
    try {
      await this.s3.send(new HeadObjectCommand({ Bucket: this.bucket, Key: key }));
      return true;
    } catch {
      return false;
    }
  }

  getPublicUrl(key: string): string {
    if (this.provider === 'r2') {
      // Use custom domain or R2 public URL
      return `https://assets.ai-marketing-os.com/${key}`;
    }
    const region = this.config.get<string>('storage.aws.region') ?? 'ap-south-1';
    return `https://${this.bucket}.s3.${region}.amazonaws.com/${key}`;
  }

  async generatePresignedUploadUrl(tenantId: string, folder: string, filename: string, contentType: string) {
    const key = this.generateKey(tenantId, folder, filename);
    const uploadUrl = await this.getSignedUploadUrl(key, contentType);
    const publicUrl = this.getPublicUrl(key);
    return { uploadUrl, publicUrl, key };
  }
}
