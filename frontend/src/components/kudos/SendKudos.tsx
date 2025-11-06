// Copyright (c) Mysten Labs, Inc.
// SPDX-License-Identifier: Apache-2.0

import { useState } from "react";
import { Card, TextField, Button, Text, Box } from "@radix-ui/themes";
import { useSendKudoMutation } from "@/mutations/kudos";
import toast from "react-hot-toast";

export function SendKudos() {
  const [recipient, setRecipient] = useState("");
  const [message, setMessage] = useState("");
  const { mutate: sendKudo, isPending } = useSendKudoMutation();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!recipient.trim()) {
      toast.error("Please enter a recipient address");
      return;
    }

    if (!message.trim()) {
      toast.error("Please enter a message");
      return;
    }

    sendKudo(
      { recipient: recipient.trim(), message: message.trim() },
      {
        onSuccess: () => {
          toast.success("Kudo sent successfully!");
          setRecipient("");
          setMessage("");
        },
        onError: (error: Error) => {
          toast.error(error.message || "Failed to send kudo");
        },
      },
    );
  };

  return (
    <Card className="p-6">
      <Text size="5" weight="bold" className="block mb-4">
        Send a Kudo
      </Text>
      <Text size="2" color="gray" className="block mb-4">
        Send a non-transferable token of appreciation to someone on Sui. Kudos are
        permanently bound to the recipient and represent verifiable on-chain recognition.
      </Text>

      <form onSubmit={handleSubmit}>
        <Box className="mb-4">
          <Text size="2" weight="medium" className="block mb-2">
            Recipient Address
          </Text>
          <TextField.Root
            placeholder="0x..."
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            disabled={isPending}
            size="3"
          />
        </Box>

        <Box className="mb-4">
          <Text size="2" weight="medium" className="block mb-2">
            Message
          </Text>
          <TextField.Root
            placeholder="Say something nice..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            disabled={isPending}
            size="3"
          />
        </Box>

        <Button type="submit" disabled={isPending} size="3">
          {isPending ? "Sending..." : "Send Kudo"}
        </Button>
      </form>
    </Card>
  );
}

