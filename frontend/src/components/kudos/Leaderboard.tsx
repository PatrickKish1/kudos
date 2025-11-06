// Copyright (c) Mysten Labs, Inc.
// SPDX-License-Identifier: Apache-2.0

import { useQuery } from "@tanstack/react-query";
import { CONSTANTS, QueryKey } from "@/constants";
import { LeaderboardData } from "@/types/types";
import { Card, Text, Box, Table } from "@radix-ui/themes";
import { ExplorerLink } from "../ExplorerLink";

export function Leaderboard() {
  const { data, isLoading } = useQuery<LeaderboardData>({
    queryKey: [QueryKey.Leaderboard],
    queryFn: async () => {
      const response = await fetch(CONSTANTS.apiEndpoint + "kudos/leaderboard");
      return response.json();
    },
  });

  if (isLoading) {
    return <Text>Loading leaderboard...</Text>;
  }

  return (
    <Box className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <Card className="p-4">
        <Text size="5" weight="bold" className="block mb-4">
          Top Receivers
        </Text>
        <Table.Root>
          <Table.Header>
            <Table.Row>
              <Table.ColumnHeaderCell>Rank</Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell>Address</Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell>Kudos</Table.ColumnHeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {data?.topReceivers.map((entry, index) => (
              <Table.Row key={entry.address}>
                <Table.Cell>{index + 1}</Table.Cell>
                <Table.Cell>
                  <ExplorerLink id={entry.address} isAddress={true} />
                </Table.Cell>
                <Table.Cell>
                  <Text weight="bold">{entry.count}</Text>
                </Table.Cell>
              </Table.Row>
            ))}
            {(!data?.topReceivers || data.topReceivers.length === 0) && (
              <Table.Row>
                <Table.Cell colSpan={3}>
                  <Text color="gray">No data yet</Text>
                </Table.Cell>
              </Table.Row>
            )}
          </Table.Body>
        </Table.Root>
      </Card>

      <Card className="p-4">
        <Text size="5" weight="bold" className="block mb-4">
          Top Senders
        </Text>
        <Table.Root>
          <Table.Header>
            <Table.Row>
              <Table.ColumnHeaderCell>Rank</Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell>Address</Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell>Kudos</Table.ColumnHeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {data?.topSenders.map((entry, index) => (
              <Table.Row key={entry.address}>
                <Table.Cell>{index + 1}</Table.Cell>
                <Table.Cell>
                  <ExplorerLink id={entry.address} isAddress={true} />
                </Table.Cell>
                <Table.Cell>
                  <Text weight="bold">{entry.count}</Text>
                </Table.Cell>
              </Table.Row>
            ))}
            {(!data?.topSenders || data.topSenders.length === 0) && (
              <Table.Row>
                <Table.Cell colSpan={3}>
                  <Text color="gray">No data yet</Text>
                </Table.Cell>
              </Table.Row>
            )}
          </Table.Body>
        </Table.Root>
      </Card>
    </Box>
  );
}

