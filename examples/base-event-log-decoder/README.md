# Base Event Log Decoder

Decode a raw EVM event log using a supplied contract ABI. This is useful when investigating Base transactions, inspecting ERC-20/ERC-721 events, or turning logs returned by an RPC provider into readable event arguments.

## Requirements

- Node.js 20 or newer
- A contract ABI JSON file containing the event definition
- A raw log JSON object with `topics` and `data` (for example, a log copied from a Base block explorer or RPC response)

## Run

From this directory:

```bash
npm install
npm test
npm run decode -- ./abi.json ./log.json
```

The ABI file must be a JSON array. The log file should contain the standard EVM `topics` array and `data` hex string. Additional RPC log fields such as `address`, `blockNumber`, and `transactionHash` may be present; they are ignored by the decoder.

Example ABI:

```json
[
  {
    "type": "event",
    "name": "Transfer",
    "inputs": [
      { "name": "from", "type": "address", "indexed": true },
      { "name": "to", "type": "address", "indexed": true },
      { "name": "value", "type": "uint256", "indexed": false }
    ]
  }
]
```

The output includes the event name and decoded arguments. Bigint values are printed as decimal strings so large token amounts are not rounded by JavaScript number conversion.

## Important limitations

- Supply the ABI that matches the event. The decoder does not discover or verify a contract ABI.
- The tool decodes one log locally; it does not connect to an RPC endpoint, fetch transactions, or verify that a log was emitted by a particular contract.
- Treat untrusted ABI and log files as input data. Decoding is not proof that an event or token transfer is legitimate.
- No wallet, private key, signing, or transaction broadcast is used.
