import { useState, useEffect, useCallback, useRef } from 'react';

export interface QueryOptions<T> {
  enabled?: boolean;
  refetchOnWindowFocus?: boolean;
  refetchInterval?: number;
  staleTime?: number;
  cacheTime?: number;
  retry?: number;
  retryDelay?: number;
  onSuccess?: (data: T) => void;
  onError?: (error: Error) => void;
}

export interface QueryResult<T> {
  data: T | undefined;
  error: Error | null;
  isLoading: boolean;
  isError: boolean;
  isSuccess: boolean;
  isFetching: boolean;
  refetch: () => Promise<void>;
  invalidate: () => void;
}

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  isStale: boolean;
}

// Simple in-memory cache
const queryCache = new Map<string, CacheEntry<any>>();

export function useQuery<T>(
  queryKey: string | string[],
  queryFn: () => Promise<T>,
  options: QueryOptions<T> = {}
): QueryResult<T> {
  const {
    enabled = true,
    refetchOnWindowFocus = true,
    refetchInterval,
    staleTime = 5 * 60 * 1000, // 5 minutes
    cacheTime = 10 * 60 * 1000, // 10 minutes
    retry = 3,
    retryDelay = 1000,
    onSuccess,
    onError
  } = options;

  const key = Array.isArray(queryKey) ? queryKey.join('.') : queryKey;
  
  const [data, setData] = useState<T | undefined>(() => {
    const cached = queryCache.get(key);
    return cached && !cached.isStale ? cached.data : undefined;
  });
  
  const [error, setError] = useState<Error | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  
  const retryCountRef = useRef(0);
  const intervalRef = useRef<NodeJS.Timeout>();
  const abortControllerRef = useRef<AbortController>();

  const fetchData = useCallback(async (showLoading = true) => {
    if (!enabled) return;

    // Cancel previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    abortControllerRef.current = new AbortController();
    
    try {
      if (showLoading && !data) setIsLoading(true);
      setIsFetching(true);
      setError(null);

      const result = await queryFn();
      
      // Cache the result
      queryCache.set(key, {
        data: result,
        timestamp: Date.now(),
        isStale: false
      });

      // Mark stale after staleTime
      setTimeout(() => {
        const cached = queryCache.get(key);
        if (cached) {
          cached.isStale = true;
        }
      }, staleTime);

      // Remove from cache after cacheTime
      setTimeout(() => {
        queryCache.delete(key);
      }, cacheTime);

      setData(result);
      retryCountRef.current = 0;
      onSuccess?.(result);
      
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Query failed');
      
      if (error.name === 'AbortError') {
        return; // Request was cancelled
      }

      if (retryCountRef.current < retry) {
        retryCountRef.current++;
        setTimeout(() => {
          fetchData(showLoading);
        }, retryDelay * retryCountRef.current);
        return;
      }

      setError(error);
      onError?.(error);
    } finally {
      setIsLoading(false);
      setIsFetching(false);
    }
  }, [key, queryFn, enabled, retry, retryDelay, staleTime, cacheTime, onSuccess, onError, data]);

  const refetch = useCallback(() => {
    return fetchData(true);
  }, [fetchData]);

  const invalidate = useCallback(() => {
    const cached = queryCache.get(key);
    if (cached) {
      cached.isStale = true;
    }
    fetchData(false);
  }, [key, fetchData]);

  // Initial fetch
  useEffect(() => {
    if (enabled) {
      const cached = queryCache.get(key);
      if (!cached || cached.isStale) {
        fetchData();
      }
    }
  }, [key, enabled, fetchData]);

  // Refetch interval
  useEffect(() => {
    if (refetchInterval && enabled) {
      intervalRef.current = setInterval(() => {
        fetchData(false);
      }, refetchInterval);

      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
      };
    }
  }, [refetchInterval, enabled, fetchData]);

  // Refetch on window focus
  useEffect(() => {
    if (refetchOnWindowFocus && enabled) {
      const handleFocus = () => {
        const cached = queryCache.get(key);
        if (!cached || cached.isStale) {
          fetchData(false);
        }
      };

      window.addEventListener('focus', handleFocus);
      return () => window.removeEventListener('focus', handleFocus);
    }
  }, [refetchOnWindowFocus, enabled, key, fetchData]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  return {
    data,
    error,
    isLoading,
    isError: !!error,
    isSuccess: !!data && !error,
    isFetching,
    refetch,
    invalidate
  };
}

// Mutation hook for POST/PUT/DELETE operations
export interface MutationOptions<TData, TVariables> {
  onSuccess?: (data: TData, variables: TVariables) => void;
  onError?: (error: Error, variables: TVariables) => void;
  onSettled?: (data: TData | undefined, error: Error | null, variables: TVariables) => void;
}

export interface MutationResult<TData, TVariables> {
  mutate: (variables: TVariables) => Promise<TData>;
  mutateAsync: (variables: TVariables) => Promise<TData>;
  data: TData | undefined;
  error: Error | null;
  isLoading: boolean;
  isError: boolean;
  isSuccess: boolean;
  reset: () => void;
}

export function useMutation<TData, TVariables>(
  mutationFn: (variables: TVariables) => Promise<TData>,
  options: MutationOptions<TData, TVariables> = {}
): MutationResult<TData, TVariables> {
  const { onSuccess, onError, onSettled } = options;
  
  const [data, setData] = useState<TData | undefined>();
  const [error, setError] = useState<Error | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const mutateAsync = useCallback(async (variables: TVariables): Promise<TData> => {
    try {
      setIsLoading(true);
      setError(null);
      
      const result = await mutationFn(variables);
      
      setData(result);
      onSuccess?.(result, variables);
      onSettled?.(result, null, variables);
      
      return result;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Mutation failed');
      setError(error);
      onError?.(error, variables);
      onSettled?.(undefined, error, variables);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [mutationFn, onSuccess, onError, onSettled]);

  const mutate = useCallback((variables: TVariables) => {
    mutateAsync(variables).catch(() => {
      // Error already handled in mutateAsync
    });
    return mutateAsync(variables);
  }, [mutateAsync]);

  const reset = useCallback(() => {
    setData(undefined);
    setError(null);
    setIsLoading(false);
  }, []);

  return {
    mutate,
    mutateAsync,
    data,
    error,
    isLoading,
    isError: !!error,
    isSuccess: !!data && !error,
    reset
  };
}

// Invalidate specific queries
export function invalidateQuery(queryKey: string | string[]) {
  const key = Array.isArray(queryKey) ? queryKey.join('.') : queryKey;
  const cached = queryCache.get(key);
  if (cached) {
    cached.isStale = true;
  }
}

// Clear all cached queries
export function clearQueryCache() {
  queryCache.clear();
}