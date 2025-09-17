"use client";

import { Connection, clusterApiUrl, PublicKey, Keypair } from "@solana/web3.js";
import * as anchor from "@coral-xyz/anchor";
import fs from "fs";   // Only works in Node, not in browser

// Load your keypair from JSON file
const secret = JSON.parse(fs.readFileSync("/Users/diogobarros/.config/solana/id.json", "utf-8"));
const keypair = Keypair.fromSecretKey(Uint8Array.from(secret));

// Wrap in Anchor Wallet
const wallet = new anchor.Wallet(keypair);

// Connection + Program ID
const DEVNET_CONNECTION = new Connection(clusterApiUrl("devnet"), "confirmed");
const PROGRAM_ID = new PublicKey("EZTK2gEHTm2BRS9rm1nmc73TW2EJPYvVwPZXa2GRfkso");


async function main() {
  const provider = new anchor.AnchorProvider(DEVNET_CONNECTION, wallet, {
    preflightCommitment: "processed",
  });

  const idl = await anchor.Program.fetchIdl(PROGRAM_ID, provider);
  if (!idl) return console.error("IDL not found on devnet!");

  const program = new anchor.Program(idl, provider);

  const [favoritesPda] = anchor.web3.PublicKey.findProgramAddressSync(
    [
      Buffer.from("favorites"),
      Buffer.from("extra-seed-to-be-secure"),
      wallet.publicKey.toBuffer(),
    ],
    PROGRAM_ID
  );

  try {
    await setFavorites(program, favoritesPda);
  } catch (err: any) {
    //console.log("SetFavorites failed, Initializing...", err.message);

    await initializeFavorites(program, favoritesPda);

    await setFavorites(program, favoritesPda);
  }

  await getFavorites(program, favoritesPda);
}

async function initializeFavorites(program: anchor.Program, favoritesPda: PublicKey) {
  const tx = await program.methods
    .initializeFavorites()
    .accounts({
      favorites: favoritesPda,
      signer: wallet.publicKey,
      systemProgram: anchor.web3.SystemProgram.programId,
    })
    .rpc();

  console.log("Initialize tx:", tx);
}

async function setFavorites(program: anchor.Program, favoritesPda: PublicKey) {
  const tx = await program.methods
    .setFavorites(0x823b2c, ["Football", "Chess"], 7)
    .accounts({
      favorites: favoritesPda,
      signer: wallet.publicKey,
    })
    .rpc();

  console.log("SetFavorites tx:", tx);
}

async function getFavorites(program: anchor.Program, favoritesPda: PublicKey) {
  const account = await program.account.favorites.fetch(favoritesPda);
  console.log("Stored data:", {
    color: account.color,
    hobbies: account.hobbies,
    number: account.number,
  });

  
}

main();
