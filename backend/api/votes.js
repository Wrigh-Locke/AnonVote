import { ethers } from 'ethers'

// 合约配置 - 需要与前端保持一致
const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS || ''
const RPC_URL = process.env.RPC_URL || 'https://devnet.zama.ai/'

// 简化的合约ABI，只包含需要的view函数
const CONTRACT_ABI = [
  {
    "inputs": [],
    "name": "getTotalVotes",
    "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "uint256", "name": "voteId", "type": "uint256" }],
    "name": "getVoteInfo",
    "outputs": [
      { "internalType": "string", "name": "title", "type": "string" },
      { "internalType": "string", "name": "description", "type": "string" },
      { "internalType": "string[]", "name": "options", "type": "string[]" },
      { "internalType": "uint256", "name": "deadline", "type": "uint256" },
      { "internalType": "uint256", "name": "totalVoters", "type": "uint256" },
      { "internalType": "bool", "name": "isActive", "type": "bool" },
      { "internalType": "bool", "name": "isRevealed", "type": "bool" },
      { "internalType": "address", "name": "creator", "type": "address" }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "uint256", "name": "voteId", "type": "uint256" }],
    "name": "isVoteExpired",
    "outputs": [{ "internalType": "bool", "name": "", "type": "bool" }],
    "stateMutability": "view",
    "type": "function"
  }
]

// 创建provider和contract实例
function getContract() {
  if (!CONTRACT_ADDRESS) {
    throw new Error('Contract address not configured')
  }
  
  const provider = new ethers.JsonRpcProvider(RPC_URL)
  return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider)
}

// CORS处理
function setCorsHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
}

// 主处理函数
export default async function handler(req, res) {
  setCorsHeaders(res)
  
  if (req.method === 'OPTIONS') {
    res.status(200).end()
    return
  }

  try {
    const contract = getContract()
    const { method, query } = req
    
    if (method === 'GET') {
      // 获取投票列表
      if (query.action === 'list') {
        return await getVotesList(contract, res, query)
      }
      
      // 获取单个投票信息
      if (query.action === 'info' && query.id) {
        return await getVoteInfo(contract, res, query.id)
      }
      
      // 获取投票统计
      if (query.action === 'stats') {
        return await getVotesStats(contract, res)
      }
      
      return res.status(400).json({ error: 'Invalid action' })
    }
    
    res.status(405).json({ error: 'Method not allowed' })
  } catch (error) {
    console.error('API Error:', error)
    res.status(500).json({ error: error.message || 'Internal server error' })
  }
}

// 获取投票列表
async function getVotesList(contract, res, query) {
  const totalVotes = await contract.getTotalVotes()
  const total = Number(totalVotes)
  
  const page = parseInt(query.page) || 1
  const limit = Math.min(parseInt(query.limit) || 10, 50) // 最多50个
  const offset = (page - 1) * limit
  
  if (total === 0) {
    return res.json({
      votes: [],
      pagination: {
        page,
        limit,
        total: 0,
        pages: 0
      }
    })
  }
  
  // 获取投票ID列表（倒序，最新的在前面）
  const startId = Math.max(0, total - offset - limit)
  const endId = Math.max(0, total - offset)
  
  const votes = []
  
  // 批量获取投票信息
  for (let i = endId - 1; i >= startId; i--) {
    try {
      const voteInfo = await contract.getVoteInfo(i)
      const isExpired = await contract.isVoteExpired(i)
      
      const [title, description, options, deadline, totalVoters, isActive, isRevealed] = voteInfo
      
      votes.push({
        id: i,
        title,
        description,
        options,
        deadline: Number(deadline),
        totalVoters: Number(totalVoters),
        isActive,
        isRevealed,
        isExpired,
        status: isRevealed ? 'completed' : isExpired ? 'expired' : 'active'
      })
    } catch (error) {
      console.error(`Error fetching vote ${i}:`, error)
    }
  }
  
  res.json({
    votes,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    }
  })
}

// 获取单个投票信息
async function getVoteInfo(contract, res, voteId) {
  const id = parseInt(voteId)
  
  if (isNaN(id) || id < 0) {
    return res.status(400).json({ error: 'Invalid vote ID' })
  }
  
  const voteInfo = await contract.getVoteInfo(id)
  const isExpired = await contract.isVoteExpired(id)
  
  const [title, description, options, deadline, totalVoters, isActive, isRevealed, creator] = voteInfo
  
  res.json({
    id,
    title,
    description,
    options,
    deadline: Number(deadline),
    totalVoters: Number(totalVoters),
    isActive,
    isRevealed,
    isExpired,
    creator,
    status: isRevealed ? 'completed' : isExpired ? 'expired' : 'active'
  })
}

// 获取投票统计
async function getVotesStats(contract, res) {
  const totalVotes = await contract.getTotalVotes()
  const total = Number(totalVotes)
  
  let activeCount = 0
  let expiredCount = 0
  let completedCount = 0
  
  // 统计各状态的投票数（这里简化处理，实际生产中可能需要缓存）
  for (let i = Math.max(0, total - 20); i < total; i++) {
    try {
      const voteInfo = await contract.getVoteInfo(i)
      const isExpired = await contract.isVoteExpired(i)
      const [, , , , , isActive, isRevealed] = voteInfo
      
      if (isRevealed) {
        completedCount++
      } else if (isExpired) {
        expiredCount++
      } else if (isActive) {
        activeCount++
      }
    } catch (error) {
      console.error(`Error fetching vote ${i}:`, error)
    }
  }
  
  res.json({
    total,
    active: activeCount,
    expired: expiredCount,
    completed: completedCount,
    timestamp: Date.now()
  })
}

