const { expect } = require("chai");
const { ethers } = require("hardhat");
const { loadFixture } = require("@nomicfoundation/hardhat-network-helpers");

describe("AnonVoteFHE", function () {
  let anonVote;
  let owner;
  let addr1;
  let addr2;
  let addr3;

  beforeEach(async function () {
    // 获取测试账户
    [owner, addr1, addr2, addr3] = await ethers.getSigners();

    // 部署合约
    const AnonVoteFHE = await ethers.getContractFactory("AnonVoteFHE");
    anonVote = await AnonVoteFHE.deploy();
    await anonVote.waitForDeployment();
  });

  describe("合约部署", function () {
    it("应该正确设置所有者", async function () {
      expect(await anonVote.owner()).to.equal(owner.address);
    });

    it("应该初始化总投票数为0", async function () {
      expect(await anonVote.getTotalVotes()).to.equal(0);
    });
  });

  describe("创建投票", function () {
    it("应该能够创建新投票", async function () {
      const title = "测试投票";
      const description = "这是一个测试投票";
      const options = ["选项A", "选项B", "选项C"];
      const deadline = Math.floor(Date.now() / 1000) + 3600; // 1小时后

      await expect(anonVote.createVote(title, description, options, deadline))
        .to.emit(anonVote, "VoteCreated")
        .withArgs(0, owner.address, title, deadline);

      const voteInfo = await anonVote.getVoteInfo(0);
      expect(voteInfo.title).to.equal(title);
      expect(voteInfo.description).to.equal(description);
      expect(voteInfo.options).to.deep.equal(options);
      expect(voteInfo.creator).to.equal(owner.address);
    });

    it("不应该允许空标题", async function () {
      const options = ["选项A", "选项B"];
      const deadline = Math.floor(Date.now() / 1000) + 3600;

      await expect(
        anonVote.createVote("", "描述", options, deadline)
      ).to.be.revertedWithCustomError(anonVote, "EmptyTitle");
    });

    it("不应该允许没有选项", async function () {
      const deadline = Math.floor(Date.now() / 1000) + 3600;

      await expect(
        anonVote.createVote("标题", "描述", [], deadline)
      ).to.be.revertedWithCustomError(anonVote, "NoOptions");
    });

    it("不应该允许过期的截止时间", async function () {
      const options = ["选项A", "选项B"];
      const pastDeadline = Math.floor(Date.now() / 1000) - 3600; // 1小时前

      await expect(
        anonVote.createVote("标题", "描述", options, pastDeadline)
      ).to.be.revertedWithCustomError(anonVote, "InvalidDeadline");
    });

    it("不应该允许太多选项", async function () {
      const options = Array.from({ length: 11 }, (_, i) => `选项${i + 1}`);
      const deadline = Math.floor(Date.now() / 1000) + 3600;

      await expect(
        anonVote.createVote("标题", "描述", options, deadline)
      ).to.be.revertedWithCustomError(anonVote, "TooManyOptions");
    });
  });

  describe("投票状态", function () {
    let voteId;
    const deadline = Math.floor(Date.now() / 1000) + 3600;

    beforeEach(async function () {
      const title = "测试投票";
      const description = "测试描述";
      const options = ["选项A", "选项B"];
      
      const tx = await anonVote.createVote(title, description, options, deadline);
      const receipt = await tx.wait();
      voteId = 0; // 第一个投票的ID
    });

    it("应该正确报告投票状态", async function () {
      expect(await anonVote.isVoteExpired(voteId)).to.be.false;
      expect(await anonVote.hasAddressVoted(voteId, addr1.address)).to.be.false;
    });

    it("应该能够提前结束投票", async function () {
      await anonVote.endVoteEarly(voteId);
      expect(await anonVote.isVoteExpired(voteId)).to.be.true;
    });

    it("非创建者不应该能够提前结束投票", async function () {
      await expect(
        anonVote.connect(addr1).endVoteEarly(voteId)
      ).to.be.revertedWithCustomError(anonVote, "NotVoteCreator");
    });
  });

  describe("查询功能", function () {
    it("应该正确增加总投票数", async function () {
      const options = ["选项A", "选项B"];
      const deadline = Math.floor(Date.now() / 1000) + 3600;

      await anonVote.createVote("投票1", "描述1", options, deadline);
      expect(await anonVote.getTotalVotes()).to.equal(1);

      await anonVote.createVote("投票2", "描述2", options, deadline);
      expect(await anonVote.getTotalVotes()).to.equal(2);
    });

    it("查询不存在的投票应该失败", async function () {
      await expect(
        anonVote.getVoteInfo(999)
      ).to.be.revertedWithCustomError(anonVote, "VoteNotFound");
    });
  });
});
