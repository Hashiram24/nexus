import api from './axiosInstance';

export interface PrometheusMetric {
  name: string;
  value: number;
  unit?: string;
}

export interface ServiceHealth {
  name: string;
  status: 'UP' | 'DOWN' | 'DEGRADED';
  latency?: number;
  uptime?: string;
  details?: Record<string, unknown>;
}

const monitoringService = {
  getServicesHealth: async (): Promise<ServiceHealth[]> => {
    const res = await api.get<ServiceHealth[]>('/monitoring/health');
    return res.data;
  },

  getMetrics: async (): Promise<PrometheusMetric[]> => {
    const res = await api.get<PrometheusMetric[]>('/monitoring/metrics');
    return res.data;
  },

  getLogs: async (params: { level?: string; page?: number; size?: number; search?: string } = {}): Promise<{ content: LogEntry[]; totalElements: number; totalPages: number; number: number }> => {
    const res = await api.get('/monitoring/logs', { params: { page: params.page ?? 0, size: params.size ?? 20, ...(params.level && { level: params.level }), ...(params.search && { search: params.search }) } });
    return res.data;
  },

  getPrivilegedUsers: async (): Promise<import('@/types').User[]> => {
    const res = await api.get('/users?role=ROLE_ADMIN,ROLE_SUPER_ADMIN,ROLE_PERSONNEL');
    return res.data.content ?? res.data;
  },
};

export interface LogEntry {
  level: 'ERROR' | 'WARN' | 'INFO' | 'DEBUG';
  message: string;
  source: string;
  timestamp: string;
  user?: string;
}

export default monitoringService;
