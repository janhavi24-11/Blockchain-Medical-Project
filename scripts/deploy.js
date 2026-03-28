const { ethers } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying with account:", deployer.address);

  const MedicalRecords = await ethers.getContractFactory("MedicalRecords");
  const contract = await MedicalRecords.deploy();
  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log("Contract deployed to:", address);

  // Read ABI from artifacts
  const artifact = require("../artifacts/contracts/MedicalRecords.sol/MedicalRecords.json");

  // Write address + ABI to frontend
  const out = { address, abi: artifact.abi };
  const outPath = path.join(__dirname, "../frontend/src/contractABI.json");
  fs.writeFileSync(outPath, JSON.stringify(out, null, 2));
  console.log("ABI written to frontend/src/contractABI.json ✅");
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});

