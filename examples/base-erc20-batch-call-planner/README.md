# Base ERC-20 Batch Call Planner

Prepare a list of individual ERC-20 `transfer` and `approve` calldata entries locally for review or for a downstream batch/multicall workflow. It supports up to 100 entries and preserves input order.

## Windows CMD

```cmd
cd examples\base-erc20-batch-call-planner
npm install
```

Create `calls.json`:

```json
{
  "chainId": 8453,
  "tokenAddress": "0x1111111111111111111111111111111111111111",
  "calls": [
    {
      "method": "transfer",
      "to": "0x2222222222222222222222222222222222222222",
      "amount": "2500000"
    },
    {
      "method": "approve",
      "spender": "0x3333333333333333333333333333333333333333",
      "amount": "0"
    }
  ]
}
```

Run:

```cmd
npm run plan -- calls.json
npm test
```

Amounts are token base units (smallest units), not display decimals. Use strings for large values. The output contains each call's target, function, arguments, and encoded calldata.

## Safety

This is a planning/encoding utility, not an atomic batch executor. It does not send RPC requests, simulate effects, sign, or broadcast transactions. Review every target, recipient, spender, and amount before using the payloads elsewhere. An approval may grant a spender permission over your tokens.
