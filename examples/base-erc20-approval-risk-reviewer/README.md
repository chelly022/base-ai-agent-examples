# Base ERC-20 Approval Risk Reviewer

Offline utility to inspect unsigned ERC-20 `approve(address,uint256)` calldata before wallet signing. It extracts the spender and raw allowance, flags maximum uint256 approvals, notes zero-allowance resets, and warns to verify finite approvals and Base chain IDs.

## Run
Requires Node.js 18+.

```sh
npm test
node review.mjs input.json
```

Example `input.json`:
```json
{"token":"0x1111111111111111111111111111111111111111","chainId":8453,"calldata":"0x095ea7b3<64-hex-spender><64-hex-allowance>"}
```
Replace placeholders with real 32-byte ABI words. Chain IDs recognized as Base are 8453 (Mainnet) and 84532 (Sepolia).

## Limits / safety
This is a local structural review, not a simulation or guarantee of safety. It does not verify token/spender identity, current allowance, contract behavior, or transaction context. A malicious or unexpected spender can still misuse an approval. Independently verify the spender and token through trusted sources; never paste private keys or signatures into this tool.
