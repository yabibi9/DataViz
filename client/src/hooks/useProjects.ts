import { useState, useEffect } from 'react';
import { mockApi } from '../services/mockData';
import { Project } from '../../../shared/schema';

interface ProjectFilters {
  status?: string;
  sector?: string;
  country?: string;
  riskLevel?: string;
  page?: number;
  limit?: number;
}

interface UseProjectsQueryResult {
  data: Project[] | null;
  total: number;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

export const useProjectsQuery = (filters: ProjectFilters = {}): UseProjectsQueryResult => {
  const [data, setData] = useState<Project[] | null>(null);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const result = await mockApi.getProjects(filters);
      setData(result.data);
      setTotal(result.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch projects');
      setData(null);
      setTotal(0);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [JSON.stringify(filters)]);

  return {
    data,
    total,
    isLoading,
    error,
    refetch: fetchData
  };
};

interface UseProjectQueryResult {
  data: Project | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

export const useProjectQuery = (id: string): UseProjectQueryResult => {
  const [data, setData] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    if (!id) return;
    
    try {
      setIsLoading(true);
      setError(null);
      const project = await mockApi.getProject(id);
      setData(project);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch project');
      setData(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  return {
    data,
    isLoading,
    error,
    refetch: fetchData
  };
};

// Analytics hooks
export const useAnalyticsQuery = () => {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const result = await mockApi.getAnalytics();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch analytics');
      setData(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return {
    data,
    isLoading,
    error,
    refetch: fetchData
  };
};

export default { useProjectsQuery, useProjectQuery, useAnalyticsQuery };