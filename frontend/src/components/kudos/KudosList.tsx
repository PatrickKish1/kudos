// Copyright (c) Mysten Labs, Inc.
// SPDX-License-Identifier: Apache-2.0

import { useInfiniteQuery } from "@tanstack/react-query";
import { CONSTANTS, QueryKey } from "@/constants";
import { KudoItem } from "./KudoItem";
import { InfiniteScrollArea } from "@/components/InfiniteScrollArea";
import { constructUrlSearchParams, getNextPageParam } from "@/utils/helpers";
import { ApiKudo, KudoListingQuery } from "@/types/types";
import { Text } from "@radix-ui/themes";

interface KudosListProps {
  params: KudoListingQuery;
}

export function KudosList({ params }: KudosListProps) {
  const { data, fetchNextPage, hasNextPage, isLoading, isFetchingNextPage } =
    useInfiniteQuery({
      initialPageParam: null,
      queryKey: [QueryKey.Kudo, params],
      queryFn: async ({ pageParam }) => {
        const response = await fetch(
          CONSTANTS.apiEndpoint +
            "kudos" +
            constructUrlSearchParams({
              ...params,
              ...(pageParam ? { cursor: pageParam as string } : {}),
            }),
        );
        return response.json();
      },
      select: (data) => data.pages.flatMap((page) => page.data),
      getNextPageParam,
    });

  if (isLoading) {
    return <Text>Loading kudos...</Text>;
  }

  if (!data || data.length === 0) {
    return <Text>No kudos found.</Text>;
  }

  return (
    <InfiniteScrollArea
      loadMore={() => fetchNextPage()}
      hasNextPage={hasNextPage}
      loading={isFetchingNextPage}
    >
      {data.map((kudo: ApiKudo) => (
        <KudoItem key={kudo.objectId} kudo={kudo} />
      ))}
    </InfiniteScrollArea>
  );
}

