#!/usr/bin/env node
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { NagClient } from 'nag-sdk';
import { createNagMcpServer } from './server.js';

const baseUrl = process.env.NAG_URL ?? 'http://localhost:8787';
const token = process.env.NAG_TOKEN;
if (!token) { console.error('NAG_TOKEN is required (create an API key with POST /v1/api-keys)'); process.exit(1); }
await createNagMcpServer(new NagClient({ baseUrl, token })).connect(new StdioServerTransport());
