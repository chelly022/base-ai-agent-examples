# Base Fee History Analyzer

Summarize recent Base block fee data using the standard JSON-RPC `eth_feeHistory` method. Reports average/minimum/maximum base fee, gas utilization, average priority fee across requested reward percentiles, and the next block's base fee.

## Setup (Windows CMD)

```cmd
cd examples\base-fee-history-analyzer
set BASE_RPC_URL=https://mainnet.base.org
npm test
node index.mjs 20
```

Use a Base Sepolia RPC endpoint for testnet. The optional argument is the number of recent blocks (1–1024). The tool requests reward percentiles 25, 50, and 75.

## Notes and safety

This is a read-only RPC utility. It does not connect a wallet, request private keys, sign, or send transactions. Fee history is descriptive; averages and percentile tips are not guaranteed future transaction costs. Some RPC providers may limit `eth_feeHistory` range or reward data.
