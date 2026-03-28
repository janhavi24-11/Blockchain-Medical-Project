import { ethers } from "ethers";

export function shortAddress(address) {
  if (!address) return "";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function isValidAddress(value) {
  return ethers.isAddress((value || "").trim());
}

export function friendlyError(error) {
  const raw =
    error?.reason ||
    error?.shortMessage ||
    error?.info?.error?.message ||
    error?.message ||
    "Something went wrong";

  if (raw.toLowerCase().includes("user rejected")) {
    return "Transaction was rejected in wallet.";
  }
  if (raw.toLowerCase().includes("metamask not found")) {
    return "MetaMask is not installed.";
  }

  return raw;
}