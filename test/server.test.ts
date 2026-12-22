import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { NagClient } from 'nag-sdk';
import { describe, expect, it } from 'vitest';
import { createNagMcpServer } from '../src/server.js';

async function connect(handler: (url: string, init: any) => unknown) {
  const calls: string[] = [];
  const fetch = (async (url: string, init: any) => { calls.push(`${init.method} ${url}`); return new Response(JSON.stringify(handler(url, init))); }) as any;
  const server = createNagMcpServer(new NagClient({ baseUrl: 'http://nag', token: 't', fetch }));
  const [a, b] = InMemoryTransport.createLinkedPair();
  const client = new Client({ name: 'test', version: '0' });
  await Promise.all([server.connect(a), client.connect(b)]);
  return { client, calls };
}

describe('nag-mcp', () => {
  it('exposes the five tools', async () => {
    const { client } = await connect(() => ({}));
    const names = (await client.listTools()).tools.map((t) => t.name).sort();
    expect(names).toEqual(['list_devices', 'list_items', 'list_open_nags', 'list_schedules', 'report_proof']);
  });
  it('lists open nags through the SDK', async () => {
    const { client, calls } = await connect(() => ({ data: [{ id: 'nag_1', status: 'open' }] }));
    const r: any = await client.callTool({ name: 'list_open_nags', arguments: {} });
    expect(r.content[0].text).toContain('nag_1');
    expect(calls).toEqual(['GET http://nag/v1/nag-sessions?status=open']);
  });
  it('reports proof and refuses a call with no target', async () => {
    const { client, calls } = await connect(() => ({ event: {}, resolved_sessions: ['nag_1'] }));
    const ok: any = await client.callTool({ name: 'report_proof', arguments: { item_id: 'item_1', source: 'claude' } });
    expect(ok.content[0].text).toContain('nag_1');
    expect(calls).toEqual(['POST http://nag/v1/proof']);
    const bad: any = await client.callTool({ name: 'report_proof', arguments: {} });
    expect(bad.isError).toBe(true);
  });
});
