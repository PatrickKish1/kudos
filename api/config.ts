// Copyright (c) Mysten Labs, Inc.
// SPDX-License-Identifier: Apache-2.0
import { readFileSync } from 'fs';
import { join } from 'path';

import { Network } from './sui-utils';

/// We assume our config files are in the format: { "packageId": "0x..." }
const parseConfigurationFile = (fileName: string) => {
	const filePath = `${fileName}.json`;
	
	// Try multiple possible locations
	const pathsToTry = [
		filePath, // Current working directory (when running from api/)
		join(process.cwd(), filePath), // Explicit current working directory
		join(__dirname, filePath), // Same directory as this config file
	];
	
	for (const path of pathsToTry) {
		try {
			return JSON.parse(readFileSync(path, 'utf8'));
		} catch {
			// Try next path
			continue;
		}
	}
	
	throw new Error(`Missing config file ${fileName}.json. Make sure to run 'npx ts-node helpers/publish-contracts.ts' first or create the file manually.`);
};

/**
 * A default configuration
 * You need to call `publish-contracts.ts` before running any functionality
 * depends on it, or update our imports to not use these json files.
 * */
export const CONFIG = {
	/// Look for events every 1s
	POLLING_INTERVAL_MS: 1000,
	DEFAULT_LIMIT: 50,
	NETWORK: (process.env.NETWORK as Network) || 'testnet',
	SWAP_CONTRACT: parseConfigurationFile('escrow-contract'),
	DEMO_CONTRACT: parseConfigurationFile('demo-contract'),
};
