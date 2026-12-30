# Base ERC-20 Decimal and Supply Auditor

Small dependency-free Node utility to validate a locally supplied ERC-20 metadata snapshot and format raw token amounts using integer arithmetic only.

## Run

```cmd
cd examples\base-erc20-decimal-audit
node index.mjs token-metadata.json
npm test
```

Example input:

```json
{
  "address": "0x0000000000000000000000000000000000008453",
  "name": "Demo Token",
  "symbol": "DEMO",
  "decimals": 6,
  "totalSupply": "123456789",
  "sampleRawAmount": "1234500"
}
```

Checks address shape, name/symbol presence, decimals range, and uint256 total supply. Outputs raw supply and whole/fractional token units, and optionally formats a raw sample amount. BigInt avoids floating-point precision loss.

This is an offline snapshot checker, not a live RPC reader or token legitimacy/security assessment. Metadata can be spoofed; verify token addresses and source data independently. ERC-20 metadata functions are optional in the standard, so missing fields are reported as warnings rather than proof of invalidity.
