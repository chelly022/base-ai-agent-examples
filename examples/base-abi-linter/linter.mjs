const MUTABILITY = new Set(["pure", "view", "nonpayable", "payable"]);
const ENTRY_TYPES = new Set(["function", "event", "error", "constructor", "fallback", "receive"]);

export function lintAbi(abi) {
  const issues = [];
  const warnings = [];
  if (!Array.isArray(abi)) return { issues: ["ABI must be a JSON array."], warnings, summary: null };

  const signatures = new Map();
  const names = new Map();
  let functions = 0, events = 0, errors = 0;

  const checkParams = (params, where) => {
    if (!Array.isArray(params)) { issues.push(`${where}: inputs/outputs must be an array.`); return; }
    params.forEach((p, i) => {
      if (!p || typeof p !== "object" || typeof p.type !== "string" || !p.type.trim())
        issues.push(`${where}[${i}]: parameter needs a non-empty type.`);
      if (p?.type?.startsWith("tuple") && !Array.isArray(p.components))
        issues.push(`${where}[${i}]: tuple type requires components array.`);
      if (p?.components) checkParams(p.components, `${where}[${i}].components`);
    });
  };

  abi.forEach((entry, i) => {
    const where = `ABI[${i}]`;
    if (!entry || typeof entry !== "object") { issues.push(`${where}: entry must be an object.`); return; }
    const type = entry.type ?? "function";
    if (!ENTRY_TYPES.has(type)) { issues.push(`${where}: unsupported entry type '${type}'.`); return; }
    if (["function", "event", "error"].includes(type) && (!entry.name || typeof entry.name !== "string"))
      issues.push(`${where}: ${type} requires a name.`);
    checkParams(entry.inputs ?? [], `${where}.inputs`);
    if (type === "function") {
      functions++;
      if (!MUTABILITY.has(entry.stateMutability))
        issues.push(`${where}: function needs valid stateMutability (pure/view/nonpayable/payable).`);
      checkParams(entry.outputs ?? [], `${where}.outputs`);
      const sig = `${entry.name}(${(entry.inputs ?? []).map(p => p.type === "uint" ? "uint256" : p.type === "int" ? "int256" : p.type).join(",")})`;
      if (signatures.has(sig)) issues.push(`${where}: duplicate function signature ${sig}.`);
      signatures.set(sig, i);
      names.set(entry.name, (names.get(entry.name) ?? 0) + 1);
      if (entry.stateMutability === "payable") warnings.push(`${where}: payable function can accept native ETH; review value handling.`);
      if (entry.stateMutability === "nonpayable" && (entry.payable === true))
        issues.push(`${where}: legacy payable=true conflicts with nonpayable stateMutability.`);
    }
    if (type === "event") {
      events++;
      if (entry.inputs?.filter(p => p.indexed).length > 3)
        issues.push(`${where}: event has more than 3 indexed parameters.`);
    }
    if (type === "error") errors++;
  });

  for (const [name, count] of names) if (count > 1)
    warnings.push(`Function name '${name}' is overloaded (${count} variants); use full signatures in clients.`);
  return { issues, warnings, summary: { entries: abi.length, functions, events, errors } };
}
