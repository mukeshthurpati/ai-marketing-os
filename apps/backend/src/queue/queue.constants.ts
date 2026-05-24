export const QUEUES = {
  VIDEO_GENERATION: 'video-generation',
  PREVIEW_GENERATION: 'preview-generation',
  TRANSCRIPTION: 'transcription',
  CAPTION_GENERATION: 'caption-generation',
  THUMBNAIL_GENERATION: 'thumbnail-generation',
  DUBBING: 'dubbing',
  EXPORT_RENDER: 'export-render',
  EMAIL_NOTIFICATION: 'email-notification',
  LIP_SYNC: 'lip-sync',
  AUTOMATION: 'automation',
  SOCIAL_PUBLISH: 'social-publish',
  ANALYTICS_SYNC: 'analytics-sync',
} as const;

export type QueueName = typeof QUEUES[keyof typeof QUEUES];

export const JOB_NAMES = {
  GENERATE_AVATAR_VIDEO: 'generate-avatar-video',
  GENERATE_REEL: 'generate-reel',
  GENERATE_PREVIEW: 'generate-preview',
  GENERATE_FINAL: 'generate-final',
  TRANSCRIBE_VIDEO: 'transcribe-video',
  GENERATE_CAPTIONS: 'generate-captions',
  GENERATE_THUMBNAIL: 'generate-thumbnail',
  DUB_VIDEO: 'dub-video',
  LIP_SYNC_VIDEO: 'lip-sync-video',
  RENDER_EXPORT: 'render-export',
  SEND_EMAIL: 'send-email',
  SEND_NOTIFICATION: 'send-notification',
  TRIGGER_AUTOMATION: 'trigger-automation',
  PUBLISH_SOCIAL_POST: 'publish-social-post',
  SYNC_ANALYTICS: 'sync-analytics',
} as const;
