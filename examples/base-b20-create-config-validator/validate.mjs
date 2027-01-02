const ADDRESS = /^0x[0-9a-fA-F]{40}$/;
const BYTES32 = /^0x[0-9a-fA-F]{64}$/;
const HEX_BYTES = /^0x(?:[0-9a-fA-F]{2})*$/;
const ZERO_ADDRESS = `0x${"0".repeat(40)}`;

export function validateB20Config(config) {
  const issues = [];
  const add = (severity, code, message) => issues.push({ severity, code, message });
  const isObject = config !== null && typeof config === "object" && !Array.isArray(config);

  if (!isObject) {
    return { valid: false, issues: [{ severity: "error", code: "CONFIG_TYPE", message: "Configuration must be a JSON object." }] };
  }

  if (config.variant !== "asset" && config.variant !== "stablecoin") {
    add("error", "VARIANT", 'variant must be either "asset" or "stablecoin".');
  }
  if (config.version !== 1) {
    add("error", "VERSION", "version must be the supported integer 1.");
  }
  for (const field of ["name", "symbol"]) {
    if (typeof config[field] !== "string" || config[field].trim().length === 0) {
      add("error", field.toUpperCase(), field + " must be a non-empty string.");
    }
  }
  if (typeof config.initialAdmin !== "string" || !ADDRESS.test(config.initialAdmin)) {
    add("error", "INITIAL_ADMIN", "initialAdmin must be a 20-byte hex address.");
  } else if (config.initialAdmin.toLowerCase() === ZERO_ADDRESS) {
    add("warning", "NO_INITIAL_ADMIN", "Zero address skips the initial admin role; ensure this is intentional.");
  }
  if (typeof config.salt !== "string" || !BYTES32.test(config.salt)) {
    add("error", "SALT", "salt must be exactly 32 bytes of hex data (bytes32).");
  }

  if (config.variant === "asset") {
    if (!Number.isInteger(config.decimals) || config.decimals < 6 || config.decimals > 18) {
      add("error", "ASSET_DECIMALS", "Asset decimals must be an integer from 6 through 18.");
    }
    if (Object.hasOwn(config, "currency")) {
      add("warning", "ASSET_CURRENCY_IGNORED", "currency is not part of the Asset creation parameters.");
    }
  }
  if (config.variant === "stablecoin") {
    if (typeof config.currency !== "string" || !/^[A-Z]+$/.test(config.currency)) {
      add("error", "CURRENCY", "Stablecoin currency must contain uppercase A-Z letters only.");
    }
    if (Object.hasOwn(config, "decimals")) {
      add("warning", "STABLECOIN_DECIMALS_IGNORED", "Stablecoin creation parameters do not include decimals.");
    }
  }

  if (config.initCalls !== undefined) {
    if (!Array.isArray(config.initCalls)) {
      add("error", "INIT_CALLS", "initCalls must be an array of hex-encoded byte strings.");
    } else {
      config.initCalls.forEach((call, index) => {
        if (typeof call !== "string" || !HEX_BYTES.test(call)) {
          add("error", "INIT_CALL_HEX", "initCalls[" + index + "] must be 0x-prefixed, even-length hex bytes.");
        }
      });
    }
  }

  add("warning", "ACTIVATION_CHECK", "Before creation, confirm the selected B20 variant is active in the Activation Registry on the target network.");
  add("warning", "ABI_ENCODING", "This tool validates a JSON manifest only; it does not ABI-encode params, derive the token address, or submit a transaction.");

  return { valid: !issues.some(issue => issue.severity === "error"), issues };
}
