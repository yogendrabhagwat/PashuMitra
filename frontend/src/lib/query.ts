import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1, // Retry failed queries once before showing error
      staleTime: 5 * 60 * 1000, // Data remains fresh for 5 minutes
    },
  },
});
