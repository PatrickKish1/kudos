// Copyright (c) Mysten Labs, Inc.
// SPDX-License-Identifier: Apache-2.0
export type ApiLockedObject = {
  id?: string;
  objectId: string;
  keyId: string;
  creator?: string;
  itemId: string;
  deleted: boolean;
};

export type ApiEscrowObject = {
  id: string;
  objectId: string;
  sender: string;
  recipient: string;
  keyId: string;
  itemId: string;
  swapped: boolean;
  cancelled: boolean;
};

export type EscrowListingQuery = {
  escrowId?: string;
  sender?: string;
  recipient?: string;
  cancelled?: string;
  swapped?: string;
  limit?: string;
};

export type LockedListingQuery = {
  deleted?: string;
  keyId?: string;
  limit?: string;
};

export type ApiKudo = {
  id: number;
  objectId: string;
  sender: string;
  receiver: string;
  message: string;
  createdAt: string; // BigInt as string
  expiresAt: string | null; // BigInt as string
  expired: boolean;
};

export type KudoListingQuery = {
  sender?: string;
  receiver?: string;
  expired?: string;
  limit?: string;
};

export type LeaderboardEntry = {
  address: string;
  count: number;
};

export type LeaderboardData = {
  topReceivers: LeaderboardEntry[];
  topSenders: LeaderboardEntry[];
};
