export const FILE_COUNT_LIMIT = 100;
export const OUTPUTS_SUBDIR = 'outputs';
export const DEFAULT_UPLOAD_MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
export const DEFAULT_UPLOAD_CONCURRENCY = 5;

export type FilesPersistedEventData = any;
export type TurnStartTime = number;
export type PersistedFile = { filePath: string; originalPath: string; content?: string; tokenCount?: number };
export type FailedPersistence = { filePath: string; error: string };
