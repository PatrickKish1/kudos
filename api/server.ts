// Copyright (c) Mysten Labs, Inc.
// SPDX-License-Identifier: Apache-2.0

import cors from 'cors';
import express from 'express';
import { createServer } from 'http';

import { prisma } from './db';
import {
	formatPaginatedResponse,
	parsePaginationForQuery,
	parseWhereStatement,
	WhereParam,
	WhereParamTypes,
} from './utils/api-queries';

const app = express();
app.use(cors());

app.use(express.json());

app.get('/', async (req, res) => {
	return res.send({ message: '🚀 API is functional 🚀' });
});

app.get('/locked', async (req, res) => {
	const acceptedQueries: WhereParam[] = [
		{
			key: 'deleted',
			type: WhereParamTypes.BOOLEAN,
		},
		{
			key: 'creator',
			type: WhereParamTypes.STRING,
		},
		{
			key: 'keyId',
			type: WhereParamTypes.STRING,
		},
		{
			key: 'objectId',
			type: WhereParamTypes.STRING,
		},
	];

	try {
		const locked = await prisma.locked.findMany({
			where: parseWhereStatement(req.query, acceptedQueries)!,
			...parsePaginationForQuery(req.query),
		});

		return res.send(formatPaginatedResponse(locked));
	} catch (e) {
		console.error(e);
		return res.status(400).send(e);
	}
});

app.get('/escrows', async (req, res) => {
	const acceptedQueries: WhereParam[] = [
		{
			key: 'cancelled',
			type: WhereParamTypes.BOOLEAN,
		},
		{
			key: 'swapped',
			type: WhereParamTypes.BOOLEAN,
		},
		{
			key: 'recipient',
			type: WhereParamTypes.STRING,
		},
		{
			key: 'sender',
			type: WhereParamTypes.STRING,
		},
	];

	try {
		const escrows = await prisma.escrow.findMany({
			where: parseWhereStatement(req.query, acceptedQueries)!,
			...parsePaginationForQuery(req.query),
		});

		return res.send(formatPaginatedResponse(escrows));
	} catch (e) {
		console.error(e);
		return res.status(400).send(e);
	}
});

app.get('/kudos', async (req, res) => {
	const acceptedQueries: WhereParam[] = [
		{
			key: 'sender',
			type: WhereParamTypes.STRING,
		},
		{
			key: 'receiver',
			type: WhereParamTypes.STRING,
		},
		{
			key: 'expired',
			type: WhereParamTypes.BOOLEAN,
		},
	];

	try {
		const kudos = await prisma.kudo.findMany({
			where: parseWhereStatement(req.query, acceptedQueries)!,
			...parsePaginationForQuery(req.query),
			orderBy: {
				createdAt: 'desc',
			},
		});

		return res.send(formatPaginatedResponse(kudos));
	} catch (e) {
		console.error(e);
		return res.status(400).send(e);
	}
});

app.get('/kudos/leaderboard', async (req, res) => {
	try {
		// Get top receivers (most kudos received)
		const topReceivers = await prisma.kudo.groupBy({
			by: ['receiver'],
			where: {
				expired: false,
			},
			_count: {
				receiver: true,
			},
			orderBy: {
				_count: {
					receiver: 'desc',
				},
			},
			take: 10,
		});

		// Get top senders (most kudos sent)
		const topSenders = await prisma.kudo.groupBy({
			by: ['sender'],
			where: {
				expired: false,
			},
			_count: {
				sender: true,
			},
			orderBy: {
				_count: {
					sender: 'desc',
				},
			},
			take: 10,
		});

		return res.send({
			topReceivers: topReceivers.map((item) => ({
				address: item.receiver,
				count: item._count.receiver,
			})),
			topSenders: topSenders.map((item) => ({
				address: item.sender,
				count: item._count.sender,
			})),
		});
	} catch (e) {
		console.error(e);
		return res.status(400).send(e);
	}
});

const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;

// Function to find the next available port
const findAvailablePort = (startPort: number): Promise<number> => {
	return new Promise((resolve, reject) => {
		const server = createServer();
		
		server.listen(startPort, () => {
			const port = (server.address() as any)?.port;
			server.close(() => resolve(port));
		});
		
		server.on('error', (err: any) => {
			if (err.code === 'EADDRINUSE') {
				// Try next port
				findAvailablePort(startPort + 1).then(resolve).catch(reject);
			} else {
				reject(err);
			}
		});
	});
};

// Start server on available port
findAvailablePort(PORT).then((availablePort) => {
	if (availablePort !== PORT) {
		console.log(`⚠️  Port ${PORT} was in use, using port ${availablePort} instead`);
	}
	
	app.listen(availablePort, () => {
		console.log(`🚀 Server ready at: http://localhost:${availablePort}`);
	});
}).catch((err) => {
	console.error('Failed to start server:', err);
	process.exit(1);
});
