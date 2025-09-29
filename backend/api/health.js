// 健康检查API
export default async function handler(req, res) {
  // CORS处理
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  
  if (req.method === 'OPTIONS') {
    res.status(200).end()
    return
  }
  
  if (req.method === 'GET') {
    res.json({
      status: 'healthy',
      timestamp: Date.now(),
      version: '1.0.0',
      services: {
        api: 'running',
        contract: process.env.CONTRACT_ADDRESS ? 'configured' : 'not configured'
      }
    })
  } else {
    res.status(405).json({ error: 'Method not allowed' })
  }
}

