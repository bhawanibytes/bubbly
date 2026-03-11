import { fetchBaseQuery } from "@reduxjs/toolkit/query/react";

/**
 * Requests go to this site's own /api, which next.config.ts passes on to the
 * backend. That way the login cookie belongs to this site, wherever the backend is.
 */
export const API = "/api";

export const baseQuery = fetchBaseQuery({ baseUrl: API });
