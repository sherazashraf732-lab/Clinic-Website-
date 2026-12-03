import { mockApi } from "./mock";
import type { ClinicApi } from "./client";

/**
 * The single entry point the UI imports.
 * TODO(backend): replace `mockApi` with the real implementation here.
 */
export const api: ClinicApi = mockApi;

export { ApiError, isApiError } from "./client";
export type { ClinicApi } from "./client";
export type * from "./types";
