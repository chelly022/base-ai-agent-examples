import { encodeErc20Call } from "./encode.mjs";

const [method, ...raw] = process.argv.slice(2);
const usage = "Usage: node index.mjs transfer <to> <amountBaseUnits> | approve <spender> <amountBaseUnits> | transferFrom <from> <to> <amountBaseUnits>";
try {
  if (!method) throw new Error(usage);
  let args;
  if (method === "transfer" && raw.length === 2) args = { to: raw[0], amount: raw[1] };
  else if (method === "approve" && raw.length === 2) args = { spender: raw[0], amount: raw[1] };
  else if (method === "transferFrom" && raw.length === 3) args = { from: raw[0], to: raw[1], amount: raw[2] };
  else throw new Error(usage);
  console.log(encodeErc20Call(method, args));
  console.error("Reminder: amounts are token base units; verify contract and parameters before signing.");
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
