import { decodeEventLog } from "viem";

export function decodeLog({ abi, log }) {
  if (!Array.isArray(abi) || abi.length === 0) {
    throw new Error("ABI must be a non-empty JSON array.");
  }

  if (!log || typeof log !== "object" || Array.isArray(log)) {
    throw new Error("Log must be a JSON object.");
  }

  if (typeof log.data !== "string" || !/^0x(?:[0-9a-fA-F]{2})*$/.test(log.data)) {
    throw new Error("Log data must be a 0x-prefixed even-length hex string.");
  }

  if (!Array.isArray(log.topics) || !log.topics.every(
    (topic) => typeof topic === "string" && /^0x[0-9a-fA-F]{64}$/.test(topic)
  )) {
    throw new Error("Log topics must be an array of 32-byte hex strings.");
  }

  return decodeEventLog({
    abi,
    data: log.data,
    topics: log.topics,
    strict: true
  });
}

export function stringifyDecodedEvent(event) {
  return JSON.stringify(
    {
      eventName: event.eventName,
      args: event.args
    },
    (_key, value) => typeof value === "bigint" ? value.toString() : value,
    2
  );
}
