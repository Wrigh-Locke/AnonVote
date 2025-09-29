#!/bin/bash

echo "🚀 启动AnonVote本地区块链..."

# 切换到合约目录
cd "$(dirname "$0")/contracts"

# 检查是否有正在运行的hardhat node
if pgrep -f "hardhat node" > /dev/null; then
    echo "⚠️  检测到已有hardhat node在运行"
    echo "正在停止现有进程..."
    pkill -f "hardhat node"
    sleep 2
fi

echo "🔧 启动本地区块链节点..."
# 后台启动hardhat node
npx hardhat node &
HARDHAT_PID=$!

echo "⏳ 等待节点启动..."
sleep 5

echo "📋 部署智能合约..."
npx hardhat run scripts/deploy.js --network localhost

echo "✅ 部署完成！"
echo ""
echo "🌐 访问应用: http://localhost:3000"
echo "⚠️  确保MetaMask连接到: Localhost 8545 (链ID: 31337)"
echo ""
echo "💡 要停止区块链节点，请按 Ctrl+C"

# 等待用户中断
wait $HARDHAT_PID

