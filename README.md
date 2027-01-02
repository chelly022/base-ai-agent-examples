# base-ai-agent-examples

Open-source AI agent examples and templates for developers building on Base.

## Examples

- [Base B20 creation config validator](examples/base-b20-create-config-validator/README.md) — validate Asset and Stablecoin creation manifests, including decimals, currency, admin, salt, and init-call hex, offline.
- [Base RPC configuration linter](examples/base-rpc-config-linter/README.md) — check Base chain IDs, RPC vs sequencer endpoints, explorer hosts, and public RPC namespace assumptions.

- [Base ERC-20 approval risk reviewer](examples/base-erc20-approval-risk-reviewer/README.md) — inspect unsigned approve calldata offline and flag unlimited allowances before signing.

- [Base ERC-20 decimal and supply auditor](examples/base-erc20-decimal-audit/README.md) — validate metadata snapshots and format raw token quantities with precision-safe integer math offline.

- [Base JSON ABI linter](examples/base-abi-linter/README.md) — check ABI structure, function mutability, tuple definitions, duplicate signatures, and review warnings offline.

- [Base transaction bundle reviewer](examples/base-tx-bundle-reviewer/README.md) — structurally review unsigned transaction JSON, chain IDs, fee fields, and total native value before signing.

- [Base RPC endpoint comparator](examples/base-rpc-endpoint-comparator/README.md) — compare multiple Base RPC endpoints for chain ID, latest block agreement, and response latency.

- [Base address checksum validator](examples/base-address-checksum-validator/README.md) — validate and normalize EVM addresses to EIP-55 checksum form offline.
- [Base ERC-20 calldata builder](examples/base-erc20-calldata-builder/README.md) — encode standard transfer, approve, and transferFrom calls offline using token base units.
- [Base ERC-20 permit typed-data builder](examples/base-erc20-permit-data-builder/README.md) — build and hash EIP-2612 permit data for Base Mainnet or Sepolia offline before signing.
- [Base ERC-20 batch call planner](examples/base-erc20-batch-call-planner/README.md) — prepare up to 100 transfer and approve calldata entries offline for review.
- [Base network health check](examples/base-network-health-check/README.md) — inspect the latest block and verify the RPC chain ID.
- [Base event log monitor](examples/base-event-log-monitor/README.md) — query contract logs over a selected block range.
- [Base event log decoder](examples/base-event-log-decoder/README.md) — decode raw Base/EVM event logs into readable arguments using a supplied ABI.
- [Base gas cost estimator](examples/base-gas-cost-estimator/README.md) — estimate transaction fees with a configurable safety buffer.
- [Base contract bytecode verifier](examples/base-contract-code-verifier/README.md) — compare deployed runtime bytecode against a trusted hash.
- [Base contract deployment inspector](examples/base-contract-deployment-inspector/README.md) — inspect successful deployment transactions, creator, deployed address, and runtime bytecode hash.
- [Base ERC-721 NFT inspector](examples/base-erc721-nft-inspector/README.md) — read an NFT's owner and token URI on Base without signing or sending transactions.
- [Base transaction receipt inspector](examples/base-transaction-receipt-inspector/README.md) — inspect transaction status, confirmations, gas usage, and execution fee from a read-only receipt query.
- [Base transaction calldata inspector](examples/base-transaction-calldata-inspector/README.md) — decode common ERC-20 calls locally without signing or broadcasting.
- [Base EIP-1559 fee inspector](examples/base-eip1559-fee-inspector/README.md) — read latest Base block and fee suggestions with RPC chain validation.
- [Base L1 data fee inspector](examples/base-l1-data-fee-inspector/README.md) — query the OP Stack Gas Price Oracle for the L1 data fee of serialized transaction bytes.
- [Base storage slot inspector](examples/base-storage-slot-inspector/README.md) — read raw contract storage slots on Base with RPC chain validation.
- [Base ERC-1967 proxy inspector](examples/base-erc1967-proxy-inspector/README.md) — inspect standard implementation, admin, and beacon slots for upgradeable contracts.
- [Base ERC-1155 balance inspector](examples/base-erc1155-balance-inspector/README.md) — read multi-token balances and metadata URIs with RPC chain validation.
- [Base transaction nonce inspector](examples/base-transaction-nonce-inspector/README.md) — compare confirmed and pending account nonces with RPC chain validation.
- [Base ERC-20 supply and metadata inspector](examples/base-erc20-supply-metadata-inspector/README.md) — read token name, symbol, decimals, and total supply with RPC chain validation.
- [Base block inspector](examples/base-block-inspector/README.md) — inspect a selected Base block's hashes, timestamp, transaction count, gas usage, and base fee.
- [Base CREATE2 address calculator](examples/base-create2-address-calculator/README.md) — predict deterministic contract addresses from a deployer, salt, and exact init code without an RPC connection.
- [Base ERC-20 transfer activity inspector](examples/base-erc20-transfer-activity-inspector/README.md) — summarize a wallet's incoming, outgoing, and net ERC-20 transfers over a selected Base block range.
- [Base Multicall read inspector](examples/base-multicall-read-inspector/README.md) — batch up to 100 read-only contract calls on Base at the latest or a selected historical block.
- [Base EIP-712 typed-data inspector](examples/base-eip712-typed-data-inspector/README.md) — validate Base chain-bound structured data and calculate its EIP-712 digest offline.
- [Base EIP-1271 signature checker](examples/base-eip1271-signature-checker/README.md) — query a smart contract wallet's signature validation result on Base with RPC chain verification.

All examples are read-only and document their setup and security limitations.
