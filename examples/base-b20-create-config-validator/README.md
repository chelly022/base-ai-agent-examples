# Base B20 creation config validator

Validate a JSON manifest for a Base-native B20 Asset or Stablecoin before preparing a `createB20` transaction.

The validator is dependency-free, offline, and read-only. It checks:
- variant and creation parameter version;
- required name and symbol;
- initial admin address and the zero-address/no-admin warning;
- bytes32 salt;
- Asset decimals (6–18) or Stablecoin uppercase currency;
- optional `initCalls` as even-length hex byte strings.

It also prints reminders to check the variant's Activation Registry status and to review ABI encoding. Base documents `createB20` as taking one dynamic creation-parameter tuple, a salt, and an array of initialization calls. Asset and Stablecoin use different parameter structs.

## Requirements

- Node.js 20 or later
- No npm dependencies

## Example

Create `b20-config.json`:

```json
{
  "variant": "asset",
  "version": 1,
  "name": "Example Corp Class A",
  "symbol": "EXM",
  "initialAdmin": "0x1111111111111111111111111111111111111111",
  "decimals": 6,
  "salt": "0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  "initCalls": []
}
```

Run:

```bash
node cli.mjs b20-config.json
```

Exit codes: `0` valid manifest, `1` validation errors, `2` usage, file, or JSON parsing error.

## Test

```bash
npm test
```

## Scope and safety

This validates a local JSON manifest only. It does not encode ABI calldata, derive the deterministic token address, check whether the variant is activated, verify issuer identity or reserves, inspect init-call semantics, connect to an RPC, sign, or submit transactions. A valid report is not an endorsement or guarantee that creation will succeed. Review every initialization call and the official B20 specification before signing.

References:
- [B20 createB20 interface](https://docs.base.org/specifications/b20/reference/interfaces/ib20-factory/create-b20)
- [Issue a stablecoin](https://docs.base.org/get-started/issue-stablecoins)
- [Create an Asset token](https://docs.base.org/build-on-base/issue-rwa/create-an-asset-token)
