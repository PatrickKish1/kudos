// Copyright (c) Mysten Labs, Inc.
// SPDX-License-Identifier: Apache-2.0

import { useState } from "react";
import { Tabs, Tooltip } from "@radix-ui/themes";
import { InfoCircledIcon } from "@radix-ui/react-icons";
import { useCurrentAccount } from "@mysten/dapp-kit";
import { SendKudos } from "@/components/kudos/SendKudos";
import { KudosList } from "@/components/kudos/KudosList";
import { Leaderboard } from "@/components/kudos/Leaderboard";

export function KudosDashboard() {
  const account = useCurrentAccount();

  const tabs = [
    {
      name: "Send Kudo",
      component: () => <SendKudos />,
      tooltip: "Send a kudo to someone on Sui",
    },
    {
      name: "My Kudos",
      component: () => (
        <KudosList
          params={{
            receiver: account?.address,
            expired: "false",
          }}
        />
      ),
      tooltip: "Kudos you have received",
    },
    {
      name: "Sent Kudos",
      component: () => (
        <KudosList
          params={{
            sender: account?.address,
            expired: "false",
          }}
        />
      ),
      tooltip: "Kudos you have sent",
    },
    {
      name: "All Kudos",
      component: () => (
        <KudosList
          params={{
            expired: "false",
          }}
        />
      ),
      tooltip: "Browse all active kudos",
    },
    {
      name: "Leaderboard",
      component: () => <Leaderboard />,
      tooltip: "Top receivers and senders",
    },
  ];

  const [tab, setTab] = useState(tabs[0].name);

  return (
    <Tabs.Root value={tab} onValueChange={setTab}>
      <Tabs.List>
        {tabs.map((tabItem, index) => {
          return (
            <Tabs.Trigger
              key={index}
              value={tabItem.name}
              className="cursor-pointer"
            >
              {tabItem.name}
              <Tooltip content={tabItem.tooltip}>
                <InfoCircledIcon className="ml-3" />
              </Tooltip>
            </Tabs.Trigger>
          );
        })}
      </Tabs.List>
      {tabs.map((tabItem, index) => {
        return (
          <Tabs.Content key={index} value={tabItem.name}>
            <div className="mt-4">{tabItem.component()}</div>
          </Tabs.Content>
        );
      })}
    </Tabs.Root>
  );
}

