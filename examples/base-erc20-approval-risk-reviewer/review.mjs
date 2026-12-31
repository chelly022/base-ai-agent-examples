export const MAX_UINT256 = (1n << 256n) - 1n;
const ADDRESS = /^0x[0-9a-fA-F]{40}$/;
const HEX = /^0x[0-9a-fA-F]*$/;
export function reviewApproval({token,chainId,calldata}={}) {
  const findings=[];
  if(!ADDRESS.test(token??"")) findings.push({level:"error",message:"Token contract address must be a 20-byte hex address."});
  if(![8453,84532].includes(Number(chainId))) findings.push({level:"warning",message:"Chain ID is not Base Mainnet (8453) or Base Sepolia (84532). Confirm the network."});
  if(typeof calldata!=="string"||!HEX.test(calldata)||calldata.length!==138) {
    findings.push({level:"error",message:"Expected exactly 68 bytes of hex calldata for approve(address,uint256)."});
    return {valid:false,token,chainId:Number(chainId),findings};
  }
  if(calldata.slice(0,10).toLowerCase()!=="0x095ea7b3") {
    findings.push({level:"error",message:"Selector is not approve(address,uint256) (0x095ea7b3)."});
    return {valid:false,token,chainId:Number(chainId),findings};
  }
  const spender="0x"+calldata.slice(10,74).slice(24);
  const amount=BigInt("0x"+calldata.slice(74,138));
  if(spender.toLowerCase()==="0x"+"0".repeat(40)) findings.push({level:"error",message:"Approval spender is the zero address."});
  if(amount===0n) findings.push({level:"info",message:"This call sets allowance to zero (revocation/reset)."});
  else if(amount===MAX_UINT256) findings.push({level:"critical",message:"Unlimited approval: spender receives maximum uint256 allowance. Prefer a limited amount if possible."});
  else findings.push({level:"warning",message:"Finite approval detected. Verify the exact amount and spender before signing."});
  return {valid:!findings.some(x=>x.level==="error"),token,chainId:Number(chainId),spender,rawAllowance:amount.toString(),unlimited:amount===MAX_UINT256,findings};
}
if(import.meta.url===`file://${process.argv[1]}`){
  try { const input=JSON.parse(await (await import("node:fs/promises")).readFile(process.argv[2]??0,"utf8")); console.log(JSON.stringify(reviewApproval(input),null,2)); }
  catch(e){ console.error("Usage: node review.mjs input.json"); process.exitCode=1; }
}