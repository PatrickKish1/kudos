// Copyright (c) Mysten Labs, Inc.
// SPDX-License-Identifier: Apache-2.0

import { CONSTANTS, QueryKey } from "@/constants";
import { useTransactionExecution } from "@/hooks/useTransactionExecution";
import { useCurrentAccount } from "@mysten/dapp-kit";
import { Transaction } from "@mysten/sui/transactions";
import { useMutation, useQueryClient } from "@tanstack/react-query";

/**
 * Builds and executes the PTB to send a kudo.
 */
export function useSendKudoMutation() {
  const currentAccount = useCurrentAccount();
  const executeTransaction = useTransactionExecution();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      recipient,
      message,
    }: {
      recipient: string;
      message: string;
    }) => {
      if (!currentAccount?.address)
        throw new Error("You need to connect your wallet!");

      if (currentAccount.address === recipient) {
        throw new Error("You cannot send a kudo to yourself!");
      }

      const txb = new Transaction();
      
      // Get the clock object (shared object at well-known address 0x6)
      // Note: For testnet/mainnet, you may need to use the actual shared object ID
      const clock = txb.object("0x6"); // Clock object address

      // Convert message to bytes
      const messageBytes = Array.from(new TextEncoder().encode(message));

      txb.moveCall({
        target: `${CONSTANTS.escrowContract.packageId}::kudos::send`,
        arguments: [
          txb.pure.address(recipient),
          txb.pure.vector("u8", messageBytes),
          clock,
        ],
      });

      return executeTransaction(txb);
    },

    onSuccess: () => {
      setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: [QueryKey.Kudo] });
      }, 1_000);
    },
  });
}

