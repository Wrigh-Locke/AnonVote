const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time, loadFixture } = require("@nomicfoundation/hardhat-network-helpers");

describe("AnonVoteFHE Integration Tests", function () {
  let anonVote;
  let owner;
  let voter1;
  let voter2;
  let voter3;

  beforeEach(async function () {
    [owner, voter1, voter2, voter3] = await ethers.getSigners();
    
    const AnonVoteFHE = await ethers.getContractFactory("AnonVoteFHE");
    anonVote = await AnonVoteFHE.deploy();
    await anonVote.waitForDeployment();
  });

  describe("完整的投票流程", function () {
    it("应该支持创建投票、投票和查看结果的完整流程", async function () {
      // 1. 创建投票
      const title = "选择公司年会地点";
      const description = "请选择您希望举办年会的地点";
      const options = ["北京", "上海", "深圳"];
      const deadline = await time.latest() + 3600; // 1小时后

      const createTx = await anonVote.createVote(title, description, options, deadline);
      await createTx.wait();

      // 验证投票创建
      const voteInfo = await anonVote.getVoteInfo(0);
      expect(voteInfo.title).to.equal(title);
      expect(voteInfo.options).to.deep.equal(options);

      // 2. 检查初始状态
      expect(await anonVote.getTotalVotes()).to.equal(1);
      expect(await anonVote.hasAddressVoted(0, voter1.address)).to.be.false;
      expect(await anonVote.isVoteExpired(0)).to.be.false;

      // 3. 模拟投票过程（注意：在真实环境中需要 FHEVM 加密）
      // 这里我们跳过实际的加密投票步骤，因为需要完整的 FHEVM 环境
      
      // 验证投票权限检查
      expect(await anonVote.hasAddressVoted(0, voter1.address)).to.be.false;
      
      // 4. 测试时间过期逻辑
      await time.increaseTo(deadline + 1);
      expect(await anonVote.isVoteExpired(0)).to.be.true;

      // 5. 验证只有创建者可以提前结束投票
      await expect(
        anonVote.connect(voter1).endVoteEarly(0)
      ).to.be.revertedWithCustomError(anonVote, "NotVoteCreator");
    });
  });

  describe("多个投票管理", function () {
    it("应该能够管理多个并发投票", async function () {
      const deadline = await time.latest() + 3600;

      // 创建多个投票
      await anonVote.createVote("投票1", "描述1", ["A", "B"], deadline);
      await anonVote.createVote("投票2", "描述2", ["C", "D", "E"], deadline);
      await anonVote.createVote("投票3", "描述3", ["F", "G"], deadline);

      expect(await anonVote.getTotalVotes()).to.equal(3);

      // 验证每个投票的信息
      const vote1 = await anonVote.getVoteInfo(0);
      const vote2 = await anonVote.getVoteInfo(1);
      const vote3 = await anonVote.getVoteInfo(2);

      expect(vote1.title).to.equal("投票1");
      expect(vote2.options).to.deep.equal(["C", "D", "E"]);
      expect(vote3.options.length).to.equal(2);
    });
  });

  describe("权限和安全测试", function () {
    let voteId;

    beforeEach(async function () {
      const deadline = await time.latest() + 3600;
      const tx = await anonVote.createVote(
        "权限测试投票",
        "测试描述",
        ["选项1", "选项2"],
        deadline
      );
      await tx.wait();
      voteId = 0;
    });

    it("应该正确管理访问权限", async function () {
      // 非创建者不能提前结束投票
      await expect(
        anonVote.connect(voter1).endVoteEarly(voteId)
      ).to.be.revertedWithCustomError(anonVote, "NotVoteCreator");

      // 创建者可以提前结束投票
      await anonVote.connect(owner).endVoteEarly(voteId);
      expect(await anonVote.isVoteExpired(voteId)).to.be.true;
    });

    it("应该正确处理无效输入", async function () {
      // 查询不存在的投票
      await expect(
        anonVote.getVoteInfo(999)
      ).to.be.revertedWithCustomError(anonVote, "VoteNotFound");

      // 无效的截止时间
      const pastDeadline = await time.latest() - 3600;
      await expect(
        anonVote.createVote("无效投票", "描述", ["A", "B"], pastDeadline)
      ).to.be.revertedWithCustomError(anonVote, "InvalidDeadline");
    });
  });

  describe("边界条件测试", function () {
    it("应该正确处理最大选项数量", async function () {
      const deadline = await time.latest() + 3600;
      
      // 最大允许的选项数
      const maxOptions = Array.from({length: 10}, (_, i) => `选项${i + 1}`);
      await expect(
        anonVote.createVote("最大选项测试", "描述", maxOptions, deadline)
      ).to.not.be.reverted;

      // 超过最大选项数
      const tooManyOptions = Array.from({length: 11}, (_, i) => `选项${i + 1}`);
      await expect(
        anonVote.createVote("过多选项测试", "描述", tooManyOptions, deadline)
      ).to.be.revertedWithCustomError(anonVote, "TooManyOptions");
    });

    it("应该正确处理空输入", async function () {
      const deadline = await time.latest() + 3600;

      // 空标题
      await expect(
        anonVote.createVote("", "描述", ["A", "B"], deadline)
      ).to.be.revertedWithCustomError(anonVote, "EmptyTitle");

      // 空选项数组
      await expect(
        anonVote.createVote("标题", "描述", [], deadline)
      ).to.be.revertedWithCustomError(anonVote, "NoOptions");
    });
  });

  describe("事件发射测试", function () {
    it("应该在投票创建时发射正确的事件", async function () {
      const title = "事件测试投票";
      const deadline = await time.latest() + 3600;

      await expect(
        anonVote.createVote(title, "描述", ["A", "B"], deadline)
      ).to.emit(anonVote, "VoteCreated")
       .withArgs(0, owner.address, title, deadline);
    });
  });

  describe("状态一致性测试", function () {
    it("应该保持状态一致性", async function () {
      const deadline = await time.latest() + 3600;

      // 创建投票前
      expect(await anonVote.getTotalVotes()).to.equal(0);

      // 创建第一个投票
      await anonVote.createVote("投票1", "描述", ["A", "B"], deadline);
      expect(await anonVote.getTotalVotes()).to.equal(1);

      const vote1Info = await anonVote.getVoteInfo(0);
      expect(vote1Info.totalVoters).to.equal(0);
      expect(vote1Info.isActive).to.be.true;
      expect(vote1Info.isRevealed).to.be.false;

      // 创建第二个投票
      await anonVote.createVote("投票2", "描述", ["C", "D"], deadline);
      expect(await anonVote.getTotalVotes()).to.equal(2);

      // 验证两个投票的独立性
      const vote2Info = await anonVote.getVoteInfo(1);
      expect(vote2Info.title).to.equal("投票2");
      expect(vote1Info.title).to.not.equal(vote2Info.title);
    });
  });
});

// 性能和 Gas 测试
describe("性能测试", function () {
  let anonVote;
  let owner;

  beforeEach(async function () {
    [owner] = await ethers.getSigners();
    const AnonVoteFHE = await ethers.getContractFactory("AnonVoteFHE");
    anonVote = await AnonVoteFHE.deploy();
    await anonVote.waitForDeployment();
  });

  it("应该测量 Gas 消耗", async function () {
    const deadline = await time.latest() + 3600;
    
    const tx = await anonVote.createVote(
      "Gas测试投票",
      "测试描述",
      ["选项1", "选项2", "选项3"],
      deadline
    );
    
    const receipt = await tx.wait();
    console.log(`创建投票 Gas 消耗: ${receipt.gasUsed.toString()}`);
    
    // 验证 Gas 消耗在合理范围内
    expect(Number(receipt.gasUsed)).to.be.lessThan(500000);
  });
});
