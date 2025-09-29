import { CONTRACT_CONFIG } from '../config/contract'

export function useContractConfig() {
  const isConfigured = Boolean(
    CONTRACT_CONFIG.address && 
    CONTRACT_CONFIG.address !== '0x0000000000000000000000000000000000000000' &&
    CONTRACT_CONFIG.address !== 'your-contract-address-here' &&
    CONTRACT_CONFIG.abi && 
    CONTRACT_CONFIG.abi.length > 0
  )

  const contractAddress = CONTRACT_CONFIG.address
  const hasValidAddress = Boolean(
    contractAddress && 
    contractAddress.startsWith('0x') && 
    contractAddress.length === 42
  )

  return {
    isConfigured: isConfigured && hasValidAddress,
    address: contractAddress,
    abi: CONTRACT_CONFIG.abi,
    error: !isConfigured ? '合约配置不完整' : !hasValidAddress ? '合约地址格式无效' : null,
  }
}

