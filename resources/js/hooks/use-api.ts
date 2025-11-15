import { useState, useEffect } from 'react';
import axios from 'axios';

interface ApiState<T> {
    data: T | null;
    loading: boolean;
    error: string | null;
}

export function useApi<T>(
    url: string,
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET',
    body?: any,
    dependencies: any[] = []
) {
    const [state, setState] = useState<ApiState<T>>({
        data: null,
        loading: true,
        error: null,
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                setState(prev => ({ ...prev, loading: true, error: null }));

                const response = await axios({
                    method,
                    url: `/api/${url}`,
                    data: body,
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json',
                    },
                });

                setState({
                    data: response.data,
                    loading: false,
                    error: null,
                });
            } catch (error: any) {
                setState({
                    data: null,
                    loading: false,
                    error: error.response?.data?.message || error.message || 'An error occurred',
                });
            }
        };

        fetchData();
    }, dependencies);

    const refetch = () => {
        // This will trigger the useEffect again
        setState(prev => ({ ...prev, loading: true }));
    };

    return { ...state, refetch };
}

export function usePost<T>(url: string, body?: any) {
    return useApi<T>(url, 'POST', body, []);
}

export function usePut<T>(url: string, body?: any) {
    return useApi<T>(url, 'PUT', body, []);
}

export function useDelete<T>(url: string) {
    return useApi<T>(url, 'DELETE', undefined, []);
}
