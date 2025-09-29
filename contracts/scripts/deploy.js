const { ethers } = require("hardhat");

async function main() {
  console.log("开始部署 AnonVoteFHE 合约...");

  // 获取部署账户
  const [deployer] = await ethers.getSigners();
  console.log("部署账户:", deployer.address);
  console.log("账户余额:", ethers.formatEther(await ethers.provider.getBalance(deployer.address)), "ETH");

  // 获取合约工厂
  const AnonVoteFHE = await ethers.getContractFactory("AnonVoteFHE");

  // 部署合约
  console.log("\n正在部署 AnonVoteFHE 合约...");
  const anonVote = await AnonVoteFHE.deploy();
  await anonVote.waitForDeployment();

  const contractAddress = await anonVote.getAddress();
  console.log("✅ AnonVoteFHE 部署成功!");
  console.log("合约地址:", contractAddress);

  // 验证合约是否正确部署
  console.log("\n验证部署...");
  const owner = await anonVote.owner();
  console.log("合约所有者:", owner);
  console.log("总投票数:", await anonVote.getTotalVotes());

  // 保存部署信息到文件
  const deploymentInfo = {
    contractAddress: contractAddress,
    deployerAddress: deployer.address,
    network: hre.network.name,
    deploymentTime: new Date().toISOString(),
    blockNumber: await ethers.provider.getBlockNumber()
  };

  const fs = require("fs");
  const path = require("path");

  // 创建 deployments 目录（如果不存在）
  const deploymentsDir = path.join(__dirname, "../deployments");
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir);
  }

  // 保存部署信息
  fs.writeFileSync(
    path.join(deploymentsDir, `${hre.network.name}.json`),
    JSON.stringify(deploymentInfo, null, 2)
  );

  console.log(`\n部署信息已保存到: deployments/${hre.network.name}.json`);

  // 如果在测试网上，提示添加合约到前端配置
  if (hre.network.name !== "hardhat" && hre.network.name !== "localhost") {
    console.log("\n🎉 部署完成！请将以下信息添加到前端配置:");
    console.log(`CONTRACT_ADDRESS="${contractAddress}"`);
    console.log(`NETWORK="${hre.network.name}"`);
  }

  return contractAddress;
}

// 只有直接运行此脚本时才执行
if (require.main === module) {
  main()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error("部署失败:", error);
      process.exit(1);
    });
}

module.exports = main;

