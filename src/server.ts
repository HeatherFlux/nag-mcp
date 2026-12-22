import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { NagClient } from 'nag-sdk';

const text = (v: unknown) => ({ content: [{ type: 'text' as const, text: JSON.stringify(v, null, 2) }] });

/** Everything MCP-specific lives here; the tools are 1:1 with SDK calls. */
export function createNagMcpServer(nag: NagClient): McpServer {
  const server = new McpServer({ name: 'nag-mcp', version: '0.1.0' });

  server.registerTool('list_devices', { description: 'List NAG pucks with online state, last event and last weight.' },
    async () => text(await nag.devices.list()));

  server.registerTool('list_items', { description: 'List items being nagged about (pills, toothbrush, ...).' },
    async () => text(await nag.items.list()));

  server.registerTool('list_schedules', {
    description: 'List schedules (times, time zone, proof requirements, escalation settings, next due time).',
    inputSchema: { item_id: z.string().optional().describe('Only schedules for this item') },
  }, async ({ item_id }) => text(await nag.schedules.list(item_id ? { item_id } : undefined)));

  server.registerTool('list_open_nags', {
    description: 'List nag sessions that are open right now, i.e. things the person has not yet proven they did.',
  }, async () => text(await nag.nagSessions.list({ status: 'open' })));

  server.registerTool('report_proof', {
    description: 'Report that a task was done. Stops nagging for the item immediately. Only call this when you have real evidence the task was done (not just because the user said they will).',
    inputSchema: {
      item_id: z.string().optional(), schedule_id: z.string().optional(),
      source: z.string().default('mcp').describe('Who/what vouches, e.g. "claude"'),
      note: z.string().optional().describe('What evidence you saw'),
    },
  }, async ({ item_id, schedule_id, source, note }) => {
    if (!item_id && !schedule_id) return { isError: true, ...text('item_id or schedule_id is required') };
    return text(await nag.proof.report({ item_id, schedule_id, source, note }));
  });

  return server;
}
