# base-ai-agent-examples

Open-source AI agent examples and templates for developers building on Base.

## Examples

- [Base network health check](examples/base-network-health-check/README.md) — inspect the latest block and verify the RPC chain ID.
- [Base event log monitor](examples/base-event-log-monitor/README.md) — query contract logs over a selected block range.
- [Base event log decoder](examples/base-event-log-decoder/README.md) — decode raw Base/EVM event logs into readable arguments using a supplied ABI.
- [Base gas cost estimator](examples/base-gas-cost-estimator/README.md) — estimate transaction fees with a configurable safety buffer.
- [Base contract bytecode verifier](examples/base-contract-code-verifier/README.md) — compare deployed runtime bytecode against a trusted hash.
- [Base ERC-20 allowance inspector](examples/base-erc20-allowance-inspector/README.md) — inspect the allowance an owner has granted to a spender without approving or revoking tokens.
- [Base ERC-721 NFT inspector](examples/base-erc721-nft-inspector/README.md) — read an NFT's owner and token URI on Base without signing or sending transactions.
- [Base transaction receipt inspector](examples/base-transaction-receipt-inspector/README.md) — inspect transaction status, confirmations, gas usage, and execution fee from a read-only receipt query.

All examples are read-only and document their setup and security limitations.
