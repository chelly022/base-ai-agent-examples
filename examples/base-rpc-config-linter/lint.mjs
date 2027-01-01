const NETWORKS = {
  "base-mainnet": { chainId: 8453, rpcHost: "mainnet.base.org", sequencerHost: "mainnet-sequencer.base.org", explorerHost: "basescan.org" },
  "base-sepolia": { chainId: 84532, rpcHost: "sepolia.base.org", sequencerHost: "sepolia-sequencer.base.org", explorerHost: "sepolia.basescan.org" }
};
const ISSUE = (level, code, message) => ({ level, code, message });
export function lintBaseConfig(config = {}) {
  const findings = [];
  const network = NETWORKS[config.network];
  if (!network) findings.push(ISSUE("error","UNKNOWN_NETWORK",'network must be "base-mainnet" or "base-sepolia".'));
  if (network && Number(config.chainId) !== network.chainId)
    findings.push(ISSUE("error","CHAIN_ID_MISMATCH",`Expected chain ID ${network.chainId} for ${config.network}; received ${config.chainId}.`));
  let rpc;
  try { rpc = new URL(config.rpcUrl); } catch {}
  if (!rpc || !["https:"].includes(rpc.protocol))
    findings.push(ISSUE("error","INVALID_RPC_URL","rpcUrl must be a valid HTTPS URL."));
  if (rpc && network) {
    if (rpc.hostname === network.sequencerHost)
      findings.push(ISSUE("error","SEQUENCER_USED_FOR_READS","The sequencer submission endpoint must not be used as the general read RPC."));
    else if (rpc.hostname === network.rpcHost)
      findings.push(ISSUE("info","OFFICIAL_PUBLIC_RPC","Using the official public Base RPC. It is rate-limited and best-effort; use a dedicated provider for production."));
  }
  if (config.transactionSubmissionUrl) {
    let submit;
    try { submit = new URL(config.transactionSubmissionUrl); } catch {}
    if (!submit || submit.protocol !== "https:")
      findings.push(ISSUE("error","INVALID_SUBMISSION_URL","transactionSubmissionUrl must be a valid HTTPS URL."));
    else if (network && submit.hostname === network.rpcHost)
      findings.push(ISSUE("warning","SUBMISSION_ENDPOINT_CHECK","Base documents a separate sequencer endpoint for transaction submission; verify your provider's recommended submission URL."));
    else if (network && submit.hostname !== network.sequencerHost)
      findings.push(ISSUE("info","CUSTOM_SUBMISSION_PROVIDER","Custom transaction submission host detected; verify that it is configured for the selected Base network."));
  }
  if (config.explorerUrl) {
    let explorer;
    try { explorer = new URL(config.explorerUrl); } catch {}
    if (!explorer || explorer.protocol !== "https:")
      findings.push(ISSUE("error","INVALID_EXPLORER_URL","explorerUrl must be a valid HTTPS URL."));
    else if (network && explorer.hostname !== network.explorerHost)
      findings.push(ISSUE("warning","EXPLORER_NETWORK_MISMATCH",`Expected ${network.explorerHost} for ${config.network}; verify the explorer network.`));
  }
  if (Array.isArray(config.requiredRpcNamespaces)) {
    for (const ns of config.requiredRpcNamespaces) {
      if (["debug","trace","txpool"].includes(ns) && rpc && network && rpc.hostname === network.rpcHost)
        findings.push(ISSUE("warning","PUBLIC_RPC_NAMESPACE_UNAVAILABLE",`The public Base RPC does not serve the ${ns} namespace; use a provider or self-hosted node that supports it.`));
    }
  }
  return { valid: !findings.some(x => x.level === "error"), network: config.network ?? null, expectedChainId: network?.chainId ?? null, findings };
}
