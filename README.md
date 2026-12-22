# nag-mcp

A thin [Model Context Protocol](https://modelcontextprotocol.io) server over [nag-sdk](../nag-sdk) so AI agents can see what NAG
is nagging about and report proof. **Optional:** nothing else in the NAG stack depends on this folder; delete it and the other
four parts are unaffected.

## License

- **Code** (source, firmware, scripts, config) is licensed under the [PolyForm Noncommercial License 1.0.0](LICENSE).
- **Documentation and design files** (READMEs, ARCHITECTURE.md, SUMMARY.md, DECISIONS.md, diagrams, hardware/3D-printable designs) are licensed under [CC BY-NC-SA 4.0](LICENSE-docs).

You may use, study, remix and share this for non-commercial purposes. Commercial use is not permitted: you may not sell it or build a commercial product from it. To ask about anything else, contact the repository owner.

Tools: `list_devices`, `list_items`, `list_schedules`, `list_open_nags`, `report_proof`.

## Run

```bash
pnpm install && pnpm build
NAG_URL=http://localhost:8787 NAG_TOKEN=<api key> node dist/index.js   # stdio transport
pnpm test
```
Create the key with `POST /v1/api-keys` (or `nag.apiKeys.create('claude')` in the SDK).

Claude Desktop / any MCP client config:
```json
{ "mcpServers": { "nag": { "command": "node", "args": ["/path/to/nag-mcp/dist/index.js"],
  "env": { "NAG_URL": "http://localhost:8787", "NAG_TOKEN": "…" } } } }
```

Note: `report_proof` lets an agent stop nagging. Give agents their own API key (revocable) and only wire it up for agents you trust to
check for real evidence. `nag-sdk` is referenced as `file:../nag-sdk` until the SDK is published; then switch to a version range.
