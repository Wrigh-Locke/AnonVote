require("@nomicfoundation/hardhat-ethers");
require("@nomicfoundation/hardhat-chai-matchers");
require("hardhat-gas-reporter");
require("solidity-coverage");
// 可通过环境变量禁用 FHEVM 插件，避免在公共 RPC 上调用 anvil_nodeInfo
const __FHEVM_PLUGIN_ENABLED = !["0", "false", "off"].includes(String(process.env.FHEVM_PLUGIN_ENABLED || "on").toLowerCase());
if (__FHEVM_PLUGIN_ENABLED) {
  try {
    require("@fhevm/hardhat-plugin");
  } catch (e) {
    console.warn("[warn] @fhevm/hardhat-plugin 未加载:", e && e.message ? e.message : e);
  }
}

// 加载环境变量
require('dotenv').config();

// This is a sample Hardhat task. To learn how to create your own go to
// https://hardhat.org/guides/create-task.html
task("accounts", "Prints the list of accounts", async (taskArgs, hre) => {
  const accounts = await hre.ethers.getSigners();
  for (const account of accounts) {
    console.log(account.address);
  }
});

// 规范化私钥：占位值或非 64 位十六进制时回退为 0x00.. 以避免 HH8 报错
const __RAW_PK = process.env.PRIVATE_KEY || "";
const __NORM_PK = __RAW_PK && !__RAW_PK.startsWith("0x") ? `0x${__RAW_PK}` : __RAW_PK;
const PRIVATE_KEY = /^0x[0-9a-fA-F]{64}$/.test(__NORM_PK) ? __NORM_PK : ("0x" + "0".repeat(64));
const ETHERSCAN_API_KEY = process.env.ETHERSCAN_API_KEY || "your-etherscan-api-key";
// 注：@fhevm/hardhat-plugin 会基于常量与网络自动扩展 provider，无需显式导入 config

/**
 * @type import('hardhat/config').HardhatUserConfig
 */
module.exports = {
  solidity: {
    version: "0.8.24",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
      viaIR: true,
    },
  },
  networks: {
    hardhat: {
      chainId: 31337,
      accounts: {
        mnemonic: process.env.MNEMONIC || "test test test test test test test test test test test junk"
      }
    },
    localhost: {
      url: "http://127.0.0.1:8545",
      chainId: 31337,
    },
    // Sepolia + FHEVM 公共 gateway/relayer（插件自动处理网关/预编译合约地址）
    sepolia: {
      url: "https://ethereum-sepolia-rpc.publicnode.com",
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
      chainId: 11155111,
    },
  },
  gasReporter: {
    enabled: process.env.REPORT_GAS !== undefined,
    currency: "USD",
  },
  etherscan: {
    apiKey: ETHERSCAN_API_KEY,
  },
  paths: {
    sources: "./contracts",
    tests: "./test",
    cache: "./cache",
    artifacts: "./artifacts",
  },
};
