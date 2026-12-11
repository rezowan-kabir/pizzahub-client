// Shared types for the backend's API response envelope.
// The server (pizzahub-server/src/utils/apiResponse.js) always answers:
//   success -> { success: true,  data, message? }
//   error   -> { success: false, message, errors? }

export interface ApiSuccess<T = unknown> {
  success: true;
  data: T;
  message?: string;
}

export interface ApiFailure {
  success: false;
  message: string;
  errors?: string[] | Record<string, string[]>;
}

export type ApiEnvelope<T = unknown> = ApiSuccess<T> | ApiFailure;
