// Copyright (c) Mysten Labs, Inc.
// SPDX-License-Identifier: Apache-2.0

import { ApiKudo } from "@/types/types";
import { Card, Text, Box, Badge } from "@radix-ui/themes";
import { ExplorerLink } from "../ExplorerLink";

interface KudoItemProps {
  kudo: ApiKudo;
}

export function KudoItem({ kudo }: KudoItemProps) {
  const createdAt = new Date(Number(kudo.createdAt) / 1000);
  const expiresAt = kudo.expiresAt ? new Date(Number(kudo.expiresAt) / 1000) : null;
  const isExpired = kudo.expired || (expiresAt && expiresAt < new Date());

  return (
    <Card className="p-4 mb-4">
      <Box className="flex justify-between items-start mb-2">
        <Box>
          <Text size="2" weight="bold" className="block mb-1">
            From: <ExplorerLink id={kudo.sender} isAddress={true} />
          </Text>
          <Text size="2" className="block mb-1">
            To: <ExplorerLink id={kudo.receiver} isAddress={true} />
          </Text>
          <Text size="1" color="gray" className="block">
            {createdAt.toLocaleDateString()} at {createdAt.toLocaleTimeString()}
          </Text>
        </Box>
        <Box className="flex gap-2">
          {isExpired && (
            <Badge color="gray" variant="soft">
              Expired
            </Badge>
          )}
          <ExplorerLink id={kudo.objectId} isAddress={false} />
        </Box>
      </Box>
      <Box className="mt-3 p-3 bg-gray-50 rounded">
        <Text size="3">{kudo.message}</Text>
      </Box>
      {expiresAt && !isExpired && (
        <Text size="1" color="gray" className="mt-2 block">
          Expires: {expiresAt.toLocaleDateString()}
        </Text>
      )}
    </Card>
  );
}

