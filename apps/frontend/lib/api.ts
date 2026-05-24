import axios, { AxiosError, AxiosInstance } from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: `${API_URL}/api/v1`,
      withCredentials: true,
      headers: { 'Content-Type': 'application/json' },
    });

    // Request interceptor — attach auth token and tenant ID
    this.client.interceptors.request.use((config) => {
      if (typeof window !== 'undefined') {
        const token = localStorage.getItem('accessToken');
        const tenantId = localStorage.getItem('currentTenantId');
        if (token) config.headers.Authorization = `Bearer ${token}`;
        if (tenantId) config.headers['X-Tenant-ID'] = tenantId;
      }
      return config;
    });

    // Response interceptor — handle 401 and token refresh
    this.client.interceptors.response.use(
      (response) => response.data,
      async (error: AxiosError) => {
        const originalRequest = error.config as any;

        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;
          try {
            const refreshToken = localStorage.getItem('refreshToken');
            if (!refreshToken) throw new Error('No refresh token');

            const response: any = await axios.post(`${API_URL}/api/v1/auth/refresh`, { refreshToken });
            const { accessToken, refreshToken: newRefresh } = response.data ?? response;

            localStorage.setItem('accessToken', accessToken);
            localStorage.setItem('refreshToken', newRefresh);

            originalRequest.headers.Authorization = `Bearer ${accessToken}`;
            return this.client(originalRequest);
          } catch {
            localStorage.clear();
            window.location.href = '/login';
          }
        }

        const message = (error.response?.data as any)?.message ?? error.message;
        return Promise.reject(new Error(message));
      },
    );
  }

  // Auth
  auth = {
    register: (data: any) => this.client.post('/auth/register', data),
    login: (data: any) => this.client.post('/auth/login', data),
    logout: (data?: any) => this.client.post('/auth/logout', data),
    refresh: (data: any) => this.client.post('/auth/refresh', data),
    me: () => this.client.get('/auth/me'),
    updateProfile: (data: any) => this.client.put('/auth/profile', data),
    changePassword: (data: any) => this.client.post('/auth/change-password', data),
  };

  // Tenants
  tenants = {
    current: () => this.client.get('/tenants/current'),
    update: (data: any) => this.client.put('/tenants/current', data),
    members: () => this.client.get('/tenants/current/members'),
    invite: (data: any) => this.client.post('/tenants/current/members/invite', data),
    updateMemberRole: (memberId: string, data: any) =>
      this.client.put(`/tenants/current/members/${memberId}/role`, data),
    removeMember: (memberId: string) =>
      this.client.delete(`/tenants/current/members/${memberId}`),
    usage: () => this.client.get('/tenants/current/usage'),
  };

  // Credits
  credits = {
    balance: () => this.client.get('/credits/balance'),
    transactions: (params?: any) => this.client.get('/credits/transactions', { params }),
    estimate: (data: any) => this.client.post('/credits/estimate', data),
  };

  // Video Projects
  projects = {
    create: (data: any) => this.client.post('/video-projects', data),
    list: (params?: any) => this.client.get('/video-projects', { params }),
    get: (id: string) => this.client.get(`/video-projects/${id}`),
    update: (id: string, data: any) => this.client.put(`/video-projects/${id}`, data),
    delete: (id: string) => this.client.delete(`/video-projects/${id}`),
    generateScript: (id: string) => this.client.post(`/video-projects/${id}/generate-script`),
    generateVideo: (id: string, data: any) => this.client.post(`/video-projects/${id}/generate`, data),
    generate: (id: string, data: any) => this.client.post(`/video-projects/${id}/generate`, data),
    jobStatus: (id: string, jobId: string) => this.client.get(`/video-projects/${id}/job/${jobId}/status`),
  };

  // Social
  social = {
    posts: {
      list: (params?: any) => this.client.get('/social/posts', { params }),
      create: (data: any) => this.client.post('/social/posts', data),
      get: (id: string) => this.client.get(`/social/posts/${id}`),
      update: (id: string, data: any) => this.client.put(`/social/posts/${id}`, data),
      delete: (id: string) => this.client.delete(`/social/posts/${id}`),
      publish: (id: string) => this.client.post(`/social/posts/${id}/publish`),
      duplicate: (id: string) => this.client.post(`/social/posts/${id}/duplicate`),
      approve: (id: string, data: any) => this.client.post(`/social/posts/${id}/approve`, data),
    },
    calendar: (params?: any) => this.client.get('/social/calendar', { params }),
    accounts: () => this.client.get('/social/accounts'),
    stats: () => this.client.get('/social/stats'),
  };

  // Integrations
  integrations = {
    list: () => this.client.get('/integrations'),
    connect: (provider: string, data: any) =>
      this.client.post(`/integrations/${provider}/connect`, data),
    disconnect: (provider: string) =>
      this.client.delete(`/integrations/${provider}/disconnect`),
    accounts: (provider: string) =>
      this.client.get(`/integrations/${provider}/accounts`),
  };

  // Brand Voice
  brandVoice = {
    list: () => this.client.get('/brand-voices'),
    create: (data: any) => this.client.post('/brand-voices', data),
    update: (id: string, data: any) => this.client.put(`/brand-voices/${id}`, data),
    delete: (id: string) => this.client.delete(`/brand-voices/${id}`),
    generateContent: (data: any) => this.client.post('/brand-voices/generate', data),
  };

  // Brand Kit
  brandKit = {
    list: () => this.client.get('/brand-kits'),
    create: (data: any) => this.client.post('/brand-kits', data),
    get: (id: string) => this.client.get(`/brand-kits/${id}`),
    update: (id: string, data: any) => this.client.put(`/brand-kits/${id}`, data),
    delete: (id: string) => this.client.delete(`/brand-kits/${id}`),
    setDefault: (id: string) => this.client.post(`/brand-kits/${id}/set-default`),
  };

  // Assets
  assets = {
    list: (params?: any) => this.client.get('/assets', { params }),
    get: (id: string) => this.client.get(`/assets/${id}`),
    getUploadUrl: (data: any) => this.client.post('/assets/upload-url', data),
    create: (data: any) => this.client.post('/assets', data),
    update: (id: string, data: any) => this.client.put(`/assets/${id}`, data),
    delete: (id: string) => this.client.delete(`/assets/${id}`),
    bulkDelete: (ids: string[]) => this.client.post('/assets/bulk-delete', { ids }),
    move: (ids: string[], folderId: string | null) =>
      this.client.post('/assets/move', { ids, folderId }),
    storage: () => this.client.get('/assets/storage'),
    folders: (parentId?: string) =>
      this.client.get('/assets/folders', { params: parentId ? { parentId } : {} }),
    createFolder: (data: any) => this.client.post('/assets/folders', data),
    renameFolder: (id: string, name: string) =>
      this.client.put(`/assets/folders/${id}`, { name }),
    deleteFolder: (id: string) => this.client.delete(`/assets/folders/${id}`),
  };

  // Analytics
  analytics = {
    overview: (params?: any) => this.client.get('/analytics/overview', { params }),
    social: (params?: any) => this.client.get('/analytics/social', { params }),
    videos: (params?: any) => this.client.get('/analytics/videos', { params }),
  };

  // Campaigns
  campaigns = {
    list: (params?: any) => this.client.get('/campaigns', { params }),
    create: (data: any) => this.client.post('/campaigns', data),
    get: (id: string) => this.client.get(`/campaigns/${id}`),
    update: (id: string, data: any) => this.client.put(`/campaigns/${id}`, data),
    delete: (id: string) => this.client.delete(`/campaigns/${id}`),
    updateStatus: (id: string, status: string) =>
      this.client.post(`/campaigns/${id}/status`, { status }),
  };

  // CRM
  crm = {
    leads: {
      list: (params?: any) => this.client.get('/crm/leads', { params }),
      create: (data: any) => this.client.post('/crm/leads', data),
    },
    inbox: (params?: any) => this.client.get('/crm/inbox', { params }),
  };

  // Video Jobs
  videoJobs = {
    list: (params?: any) => this.client.get('/video-jobs', { params }),
    get: (id: string) => this.client.get(`/video-jobs/${id}`),
    cancel: (id: string) => this.client.post(`/video-jobs/${id}/cancel`),
    progress: (id: string) => this.client.get(`/video-jobs/${id}/progress`),
  };

  // Notifications
  notifications = {
    list: (params?: any) => this.client.get('/notifications', { params }),
    unreadCount: () => this.client.get('/notifications/unread-count'),
    markRead: (id: string) => this.client.post(`/notifications/${id}/read`),
    markAllRead: () => this.client.post('/notifications/read-all'),
  };

  // Admin
  admin = {
    dashboard: () => this.client.get('/admins/dashboard'),
    tenants: (params?: any) => this.client.get('/admins/tenants', { params }),
    users: (params?: any) => this.client.get('/admins/users', { params }),
    jobs: (params?: any) => this.client.get('/admins/jobs', { params }),
    addCredits: (data: any) => this.client.post('/admins/credits/grant', data),
    logs: (params?: any) => this.client.get('/admins/logs', { params }),
  };

  // Avatars & Voices
  avatars = { list: (params?: any) => this.client.get('/avatars', { params }) };
  voices = {
    list: (params?: any) => this.client.get('/voices', { params }),
    clone: (data: any) => this.client.post('/voices/clone', data),
  };

  // Plans & Subscriptions
  plans = { list: () => this.client.get('/plans') };
  subscription = {
    current: () => this.client.get('/subscriptions/current'),
    subscribe: (data: any) => this.client.post('/subscriptions/subscribe', data),
    cancel: () => this.client.post('/subscriptions/cancel'),
  };

  // Payments
  payments = {
    createOrder: (data: any) => this.client.post('/payments/create-order', data),
    verify: (data: any) => this.client.post('/payments/verify', data),
    history: () => this.client.get('/payments/history'),
    invoices: () => this.client.get('/payments/invoices'),
  };

  // Support
  support = {
    tickets: {
      list: (params?: any) => this.client.get('/support/tickets', { params }),
      create: (data: any) => this.client.post('/support/tickets', data),
      get: (id: string) => this.client.get(`/support/tickets/${id}`),
      updateStatus: (id: string, status: string) =>
        this.client.post(`/support/tickets/${id}/status`, { status }),
    },
    faqs: () => this.client.get('/support/faqs'),
    searchFaq: (q: string) => this.client.get('/support/faqs/search', { params: { q } }),
  };
}

export const api = new ApiClient();
export default api;
