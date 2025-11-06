// Copyright (c) Mysten Labs, Inc.
// SPDX-License-Identifier: Apache-2.0

import { SuiEvent } from '@mysten/sui/client';
import { Prisma } from '@prisma/client';

import { prisma } from '../db';

type KudosCreated = {
	kudo_id: string;
	sender: string;
	receiver: string;
	message: number[]; // vector<u8> comes as number array
	created_at: string; // BigInt as string
	expires_at: string; // BigInt as string
};

/**
 * Handles all events emitted by the `kudos` module.
 * Kudos are non-transferable SBTs that represent appreciation/gratitude.
 */
export const handleKudosObjects = async (events: SuiEvent[], type: string) => {
	const updates: Record<string, Prisma.KudoCreateInput> = {};

	for (const event of events) {
		if (!event.type.startsWith(type)) throw new Error('Invalid event module origin');
		
		if (event.type.endsWith('::KudosCreated')) {
			const data = event.parsedJson as KudosCreated;
			
			// Convert message from number array to UTF-8 string
			const messageBytes = data.message || [];
			const message = Buffer.from(messageBytes).toString('utf-8');
			
			// Convert to BigInt (handles both string and number from JSON)
			const createdAt = BigInt(data.created_at?.toString() || '0');
			const expiresAt = BigInt(data.expires_at?.toString() || '0');
			
			// Check if expired (current time > expires_at)
			const now = BigInt(Date.now());
			const expired = now > expiresAt;
			
			updates[data.kudo_id] = {
				objectId: data.kudo_id,
				sender: data.sender,
				receiver: data.receiver,
				message,
				createdAt,
				expiresAt,
				expired,
			};
		}
	}

	// Insert/update kudos in database
	const promises = Object.values(updates).map((update) =>
		prisma.kudo.upsert({
			where: {
				objectId: update.objectId,
			},
			create: update,
			update: {
				...update,
				// Update expired status on each indexer run
				expired: update.expired,
			},
		}),
	);
	await Promise.all(promises);
};

