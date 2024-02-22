import { flatPaginatedIndexQ, flatdPaginatedQ } from "@/utils/functions";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useMemo } from "react";

import type { IGPAP, usePaginationParamProps } from "@/types";

export function useTablePagination<G>({ queryKey, queryCaller }: usePaginationParamProps) {
  const { data, hasNextPage, fetchNextPage, isFetching, refetch, ...repl } = useInfiniteQuery<IGPAP<G>>({
    queryKey,
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.metadata.next,
    getPreviousPageParam: (firstPage) => firstPage.metadata.prev,
    queryFn: ({ pageParam }) => queryCaller(pageParam) as Promise<IGPAP<G>>,
  });

  const flatData = useMemo(() => flatdPaginatedQ<G>(data), [data]);

  return {
    refetch,
    flatData,
    isFetching,
    hasNextPage,
    fetchNextPage,
    ...repl,
  };
}

export function useInititePagination<G>({ queryCaller, queryKey, arrProp }: usePaginationParamProps) {
  const { data, hasNextPage, fetchNextPage, isFetching, refetch, isLoading, ...repl } = useInfiniteQuery<IGPAP<G>>(
    {
      queryKey,
      initialPageParam: 0,
      getNextPageParam: (lastPage) => lastPage.metadata.next,
      getPreviousPageParam: (firstPage) => firstPage.metadata.prev,
      queryFn: ({ pageParam }) => queryCaller(pageParam) as Promise<IGPAP<G>>,
    }
  );

  const flatData = useMemo(() => flatPaginatedIndexQ<G>(data, arrProp), [data]) as G;

  return {
    flatData,
    hasNextPage,
    fetchNextPage,
    isFetching,
    refetch,
    isLoading,
    ...repl,
  };
}
