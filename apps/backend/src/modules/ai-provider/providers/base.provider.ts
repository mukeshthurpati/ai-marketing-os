import { Logger } from '@nestjs/common';
import { AIProviderType } from '@prisma/client';
import { IAIProvider } from '../interfaces/ai-provider.interface';
import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';

export abstract class BaseProvider implements IAIProvider {
  abstract readonly providerType: AIProviderType;
  protected readonly logger: Logger;
  protected readonly http: AxiosInstance;

  constructor(name: string, baseURL: string, headers: Record<string, string> = {}) {
    this.logger = new Logger(name);
    this.http = axios.create({
      baseURL,
      headers: { 'Content-Type': 'application/json', ...headers },
      timeout: 30000,
    });

    // Response interceptor for error normalization
    this.http.interceptors.response.use(
      (r) => r,
      (error) => {
        const status = error.response?.status;
        const message = error.response?.data?.message || error.message;
        this.logger.error(`API Error [${status}]: ${message}`, error.response?.data);
        return Promise.reject(error);
      },
    );
  }

  async isAvailable(): Promise<boolean> {
    try {
      await this.healthCheck();
      return true;
    } catch {
      return false;
    }
  }

  protected abstract healthCheck(): Promise<void>;

  protected async request<T>(config: AxiosRequestConfig, retries = 3): Promise<T> {
    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        const response = await this.http.request<T>(config);
        return response.data;
      } catch (error: any) {
        const status = error.response?.status;
        const isRetryable = !status || status >= 500 || status === 429;
        if (!isRetryable || attempt === retries) throw error;
        const delay = Math.pow(2, attempt) * 1000 + Math.random() * 1000;
        this.logger.warn(`Attempt ${attempt} failed, retrying in ${delay}ms...`);
        await new Promise((r) => setTimeout(r, delay));
      }
    }
    throw new Error('Max retries exceeded');
  }
}
