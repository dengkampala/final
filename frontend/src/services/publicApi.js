/**
 * A separate axios instance for public (unauthenticated) endpoints.
 * Does NOT have the 401 redirect interceptor — safe to use on the Register page.
 */
import axios from 'axios';
import { API_URL } from '../utils/constants';

const publicApi = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

export default publicApi;
