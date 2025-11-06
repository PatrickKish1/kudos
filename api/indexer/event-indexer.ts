// Copyright (c) Mysten Labs, Inc.
// SPDX-License-Identifier: Apache-2.0

import { EventId, SuiClient, SuiEvent, SuiEventFilter } from '@mysten/sui/client';

import { CONFIG } from '../config';
import { prisma } from '../db';
import { getClient } from '../sui-utils';
import { handleEscrowObjects } from './escrow-handler';
import { handleLockObjects } from './locked-handler';
import { handleKudosObjects } from './kudos-handler';

type SuiEventsCursor = EventId | null | undefined;

type EventExecutionResult = {
	cursor: SuiEventsCursor;
	hasNextPage: boolean;
};

type EventTracker = {
	// The module that defines the type, with format `package::module`
	type: string;
	filter: SuiEventFilter;
	callback: (events: SuiEvent[], type: string) => any;
};

const EVENTS_TO_TRACK: EventTracker[] = [
	{
		type: `${CONFIG.SWAP_CONTRACT.packageId}::lock`,
		filter: {
			MoveEventModule: {
				module: 'lock',
				package: CONFIG.SWAP_CONTRACT.packageId,
			},
		},
		callback: handleLockObjects,
	},
	{
		type: `${CONFIG.SWAP_CONTRACT.packageId}::shared`,
		filter: {
			MoveEventModule: {
				module: 'shared',
				package: CONFIG.SWAP_CONTRACT.packageId,
			},
		},
		callback: handleEscrowObjects,
	},
	{
		type: `${CONFIG.SWAP_CONTRACT.packageId}::kudos`,
		filter: {
			MoveEventModule: {
				module: 'kudos',
				package: CONFIG.SWAP_CONTRACT.packageId,
			},
		},
		callback: handleKudosObjects,
	},
];

const executeEventJob = async (
	client: SuiClient,
	tracker: EventTracker,
	cursor: SuiEventsCursor,
): Promise<EventExecutionResult> => {
	try {
		// get the events from the chain.
		// For this implementation, we are going from start to finish.
		// This will also allow filling in a database from scratch!
		const { data, hasNextPage, nextCursor } = await client.queryEvents({
			query: tracker.filter,
			cursor,
			order: 'ascending',
		});

		// handle the data transformations defined for each event
		await tracker.callback(data, tracker.type);

		// We only update the cursor if we fetched extra data (which means there was a change).
		if (nextCursor && data.length > 0) {
			await saveLatestCursor(tracker, nextCursor);

			return {
				cursor: nextCursor,
				hasNextPage,
			};
		}
	} catch (e: any) {
		// If the cursor is stale (transaction not found), clear it and start fresh
		if (e?.code === -32603 && e?.message?.includes('Could not find the referenced transaction')) {
			console.warn(`Stale cursor detected for ${tracker.type}, clearing and starting fresh...`);
			// Clear the stale cursor from database
			try {
				await prisma.cursor.delete({
					where: { id: tracker.type },
				}).catch(() => {
					// Ignore if cursor doesn't exist
				});
			} catch {
				// Ignore errors
			}
			// Return null cursor to start from beginning - this will prevent infinite loop
			// by ensuring we don't try to use the stale cursor again
			return {
				cursor: null,
				hasNextPage: false,
			};
		}
		// For other errors, log but don't crash - just wait and retry
		if (e?.code !== -32603) {
			console.error(`Error in event job for ${tracker.type}:`, e?.message || e);
		}
	}
	// By default, we return the same cursor as passed in.
	return {
		cursor,
		hasNextPage: false,
	};
};

// Track if we just cleared a stale cursor to prevent infinite loops
const staleCursorCleared = new Set<string>();

const runEventJob = async (client: SuiClient, tracker: EventTracker, cursor: SuiEventsCursor) => {
	const result = await executeEventJob(client, tracker, cursor);

	// If we just cleared a stale cursor and got null, mark it so we don't keep trying
	if (result.cursor === null && cursor !== null) {
		staleCursorCleared.add(tracker.type);
	} else if (result.cursor !== null) {
		// If we successfully got a cursor, clear the stale flag
		staleCursorCleared.delete(tracker.type);
	}

	// Trigger a timeout. Depending on the result, we either wait 0ms or the polling interval.
	// Add a small delay if we just cleared a stale cursor to prevent rapid retries
	const delay = staleCursorCleared.has(tracker.type) 
		? CONFIG.POLLING_INTERVAL_MS * 2  // Wait longer after clearing stale cursor
		: (result.hasNextPage ? 0 : CONFIG.POLLING_INTERVAL_MS);

	setTimeout(
		() => {
			runEventJob(client, tracker, result.cursor);
		},
		delay,
	);
};

/**
 * Gets the latest cursor for an event tracker, either from the DB (if it's undefined)
 *  or from the running cursors.
 */
const getLatestCursor = async (tracker: EventTracker): Promise<SuiEventsCursor> => {
	try {
		const cursor = await prisma.cursor.findUnique({
			where: {
				id: tracker.type,
			},
		});

		if (!cursor) {
			return null;
		}

		// Return cursor in the format expected by Sui
		return {
			eventSeq: cursor.eventSeq,
			txDigest: cursor.txDigest,
		};
	} catch (e) {
		console.error(`Error getting cursor for ${tracker.type}:`, e);
		return null;
	}
};

/**
 * Saves the latest cursor for an event tracker to the db, so we can resume
 * from there.
 * */
const saveLatestCursor = async (tracker: EventTracker, cursor: EventId) => {
	const data = {
		eventSeq: cursor.eventSeq,
		txDigest: cursor.txDigest,
	};

	return prisma.cursor.upsert({
		where: {
			id: tracker.type,
		},
		update: data,
		create: { id: tracker.type, ...data },
	});
};

/// Sets up all the listeners for the events we want to track.
/// They are polling the RPC endpoint every second.
export const setupListeners = async () => {
	for (const event of EVENTS_TO_TRACK) {
		runEventJob(getClient(CONFIG.NETWORK), event, await getLatestCursor(event));
	}
};
