# Base JSON ABI Linter

A dependency-free Node.js utility that performs quick structural checks on a JSON ABI used by Base/EVM contract clients.

## Run

```cmd
cd examples\base-abi-linter
node index.mjs path\to\contract-abi.json
npm test
```

## Checks

- ABI entry types and required function/event/error names
- Parameter and output arrays, including tuple component arrays
- Function state mutability values
- Duplicate normalized function signatures (basic `uint`/`int` aliases)
- Conflicting legacy payable flag and mutability
- Payable-function and overloaded-name review warnings
- Event indexed-parameter count

The tool reads a local JSON file only. It does not connect to Base RPC, compile Solidity, compute Keccak selectors, prove ABI matches deployed bytecode, audit contract security, or guarantee that calls are safe. Review warnings manually and compare the ABI with trusted source/compiler output.

ABI structure follows the Solidity JSON ABI specification: https://docs.solidity.org/en/latest/abi-spec.html
