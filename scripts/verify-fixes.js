#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

console.log('🔧 验证 AnonVote 修复状态...\n');

// 检查文件是否存在
function checkFile(filePath, description) {
  const exists = fs.existsSync(filePath);
  console.log(`${exists ? '✅' : '❌'} ${description}: ${filePath}`);
  return exists;
}

// 运行命令并检查结果
function runCommand(command, cwd, description) {
  return new Promise((resolve) => {
    console.log(`\n🧪 测试: ${description}`);
    console.log(`📂 目录: ${cwd}`);
    console.log(`⚡ 命令: ${command}\n`);

    const [cmd, ...args] = command.split(' ');
    const child = spawn(cmd, args, { 
      cwd, 
      stdio: 'pipe',
      shell: true 
    });

    let output = '';
    let errorOutput = '';

    child.stdout.on('data', (data) => {
      output += data.toString();
    });

    child.stderr.on('data', (data) => {
      errorOutput += data.toString();
    });

    child.on('close', (code) => {
      console.log(`📤 输出:\n${output}`);
      if (errorOutput) {
        console.log(`⚠️  错误输出:\n${errorOutput}`);
      }
      console.log(`🏁 退出代码: ${code}`);
      console.log(`${code === 0 ? '✅ 成功' : '❌ 失败'}\n`);
      console.log('-'.repeat(50));
      resolve(code === 0);
    });

    // 超时处理
    setTimeout(() => {
      child.kill();
      console.log('⏰ 命令超时，已终止');
      resolve(false);
    }, 30000);
  });
}

async function main() {
  const projectRoot = path.resolve(__dirname, '..');
  
  console.log('📋 检查关键文件...');
  
  // 检查关键文件
  const files = [
    [path.join(projectRoot, 'package.json'), '主配置文件'],
    [path.join(projectRoot, 'frontend/package.json'), '前端配置文件'],
    [path.join(projectRoot, 'contracts/package.json'), '合约配置文件'],
    [path.join(projectRoot, 'backend/package.json'), '后端配置文件'],
    [path.join(projectRoot, 'frontend/src/index.css'), '前端样式文件'],
    [path.join(projectRoot, 'contracts/hardhat.config.js'), 'Hardhat 配置文件']
  ];

  files.forEach(([filePath, description]) => {
    checkFile(filePath, description);
  });

  console.log('\n📋 测试各个模块...\n');

  // 测试合约编译
  const contractSuccess = await runCommand(
    'npx hardhat compile',
    path.join(projectRoot, 'contracts'),
    '合约编译测试'
  );

  // 测试合约测试
  const testSuccess = await runCommand(
    'npx hardhat test --grep "应该正确设置所有者"',
    path.join(projectRoot, 'contracts'), 
    '合约基础测试'
  );

  // 测试前端构建
  const frontendBuildSuccess = await runCommand(
    'npm run build',
    path.join(projectRoot, 'frontend'),
    '前端构建测试'
  );

  // 汇总结果
  console.log('\n📊 修复状态汇总:');
  console.log('='.repeat(50));
  console.log(`合约编译: ${contractSuccess ? '✅ 正常' : '❌ 失败'}`);
  console.log(`合约测试: ${testSuccess ? '✅ 正常' : '❌ 失败'}`);
  console.log(`前端构建: ${frontendBuildSuccess ? '✅ 正常' : '❌ 失败'}`);

  if (contractSuccess && testSuccess && frontendBuildSuccess) {
    console.log('\n🎉 所有修复验证成功！项目可以正常工作。');
  } else {
    console.log('\n⚠️  部分测试失败，可能需要进一步调试。');
  }

  console.log('\n📚 下一步操作:');
  console.log('1. 运行 `npm run dev:frontend-only` 启动前端');
  console.log('2. 部署合约: `cd contracts && npm run deploy`');  
  console.log('3. 配置环境变量并启动完整系统');
}

main().catch(console.error);

