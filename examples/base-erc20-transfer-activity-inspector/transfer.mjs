import { formatUnits, isAddress } from 'viem';

export function validateBlockRange(fromBlock, toBlock, maxSpan = 50_000) {
  if (!Number.isSafeInteger(fromBlock) || fromBlock < 0) {
    throw new Error('FROM_BLOCK must be a non-negative safe integer');
  }
  if (!Number.isSafeInteger(toBlock) || toBlock < 0) {
    throw new Error('TO_BLOCK must be a non-negative safe integer');
  }
  if (toBlock < fromBlock) {
    throw new Error('TO_BLOCK must be greater than or equal to FROM_BLOCK');
  }
  if (!Number.isSafeInteger(maxSpan) || maxSpan < 0 || toBlock - fromBlock > maxSpan) {
    throw new Error(`Block range cannot exceed ${maxSpan} blocks`);
  }
  return { fromBlock: BigInt(fromBlock), toBlock: BigInt(toBlock) };
}

export function readConfig(env = process.env) {
  const tokenAddress = env.TOKEN_ADDRESS;
  const accountAddress = env.ACCOUNT_ADDRESS;
  if (!tokenAddress || !isAddress(tokenAddress)) {
    throw new Error('Set TOKEN_ADDRESS to a valid ERC-20 contract address');
  }
  if (!accountAddress || !isAddress(accountAddress)) {
    throw new Error('Set ACCOUNT_ADDRESS to a valid wallet address');
  }

  return {
    tokenAddress,
    accountAddress,
    ...validateBlockRange(Number(env.FROM_BLOCK), Number(env.TO_BLOCK)),
  };
}

export function summarizeTransfers(logs, accountAddress, decimals) {
  if (!Array.isArray(logs)) throw new Error('logs must be an array');
  if (!isAddress(accountAddress)) throw new Error('accountAddress must be a valid address');
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 255) {
    throw new Error('decimals must be an integer from 0 to 255');
  }

  const account = accountAddress.toLowerCase();
  let incoming = 0n;
  let outgoing = 0n;
  let selfTransfers = 0;
  const transfers = [];

  for (const log of logs) {
    const { from, to, value } = log.args ?? {};
    if (!isAddress(from) || !isAddress(to) || typeof value !== 'bigint' || value < 0n) {
      throw new Error('Each log must contain valid from/to addresses and a non-negative bigint value');
    }

    const isOutgoing = from.toLowerCase() === account;
    const isIncoming = to.toLowerCase() === account;
    if (!isOutgoing && !isIncoming) continue;

    if (isOutgoing && isIncoming) {
      selfTransfers += 1;
    } else if (isOutgoing) {
      outgoing += value;
    } else {
      incoming += value;
    }

    transfers.push({
      blockNumber: log.blockNumber?.toString() ?? null,
      transactionHash: log.transactionHash ?? null,
      logIndex: log.logIndex ?? null,
      from,
      to,
      value: value.toString(),
      formattedValue: formatUnits(value, decimals),
      direction: isOutgoing && isIncoming ? 'self' : isOutgoing ? 'out' : 'in',
    });
  }

  transfers.sort((a, b) => {
    const blockDiff = BigInt(a.blockNumber ?? '0') - BigInt(b.blockNumber ?? '0');
    if (blockDiff !== 0n) return blockDiff < 0n ? -1 : 1;
    return (a.logIndex ?? 0) - (b.logIndex ?? 0);
  });

  const net = incoming - outgoing;
  return {
    transferCount: transfers.length,
    incomingRaw: incoming.toString(),
    outgoingRaw: outgoing.toString(),
    netRaw: net.toString(),
    incoming: formatUnits(incoming, decimals),
    outgoing: formatUnits(outgoing, decimals),
    net: formatUnits(net, decimals),
    selfTransferCount: selfTransfers,
    transfers,
  };
}
