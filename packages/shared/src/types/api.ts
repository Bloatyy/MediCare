import type { HealthStatus } from '../constants/health.js';

/** Envelope shared by every MediCare+ API response. */
export interface ApiMeta {
  timestamp: string;
}

export interface ApiSuccessResponse<TData> {
  success: true;
  data: TData;
  meta?: ApiMeta;
}

export interface ApiErrorPayload {
  code: string;
  message: string;
  details?: unknown;
}

export interface ApiErrorResponse<TData = never> {
  success: false;
  error: ApiErrorPayload;
  /** Optional payload for degraded states (for example a disconnected database). */
  data?: TData;
  meta?: ApiMeta;
}

export type ApiResponse<TData> = ApiSuccessResponse<TData> | ApiErrorResponse<TData>;

/** Payload of `GET /api/health`. */
export interface HealthPayload {
  status: HealthStatus;
  service: string;
  version: string;
  uptimeSeconds: number;
  environment: string;
  timestamp: string;
}

/** Connection state of the MongoDB driver. */
export interface DatabaseStatus {
  /** True only when the driver reports an open connection. */
  connected: boolean;
  /** Driver state name, e.g. `connected`, `connecting`, `disconnected`. */
  state: string;
  /** Host of the target deployment — never contains credentials. */
  host?: string;
  /** Database name of the target deployment. */
  name?: string;
}

/** Payload of `GET /api/health/db`. */
export interface DatabaseHealthPayload {
  status: HealthStatus;
  database: DatabaseStatus;
}
