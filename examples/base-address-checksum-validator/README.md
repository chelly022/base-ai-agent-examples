# Base Address Checksum Validator

Validate a 20-byte EVM address and normalize it to its EIP-55 checksum representation. This small CLI is useful for catching malformed addresses and spotting non-canonical casing before copying addresses into Base scripts, config, or contract calls.

## Requirements

- Node.js 18+
- npm

## Windows CMD setup

```cmd
cd examples\base-address-checksum-validator
npm install
node index.mjs 0x52908400098527886E0F7030069857D2E4169EE7
npm test
```

## Example output

```text
Address: 0x52908400098527886E0F7030069857D2E4169EE7
EIP-55:  0x52908400098527886E0F7030069857D2E4169EE7
Input checksum: valid / canonical
```

Lowercase and uppercase addresses are normalized to EIP-55. Invalid-length, non-hex, and incorrectly mixed-case checksum addresses are rejected.

## Safety and limitations

This is an offline formatting and validation utility. It does not connect to Base RPC, access a wallet, sign messages, or send transactions. A valid checksum only helps detect typing/casing errors; it does not prove that an address is trustworthy, belongs to a particular person, or is deployed on Base. Always verify the destination through a trusted source before sending assets.
