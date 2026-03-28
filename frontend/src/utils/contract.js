import { ethers } from "ethers";
import contractData from "../contractABI.json";

export async function getContract() {
  if (!window.ethereum) throw new Error("MetaMask not found");
  const provider = new ethers.BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();
  return new ethers.Contract(contractData.address, contractData.abi, signer);
}