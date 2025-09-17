import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { FavoriteProgram } from "../target/types/favorite_program";

describe("favorite-program", () => {
  // Configure the client to use the local cluster.
  let color = 0x823B2C;
  let hobbies = ["Football", "Chess", "Gaming", "Hanging out"];
  let number = 7 // Like Cristiano Ronaldo (lol)
  
  const provider = anchor.AnchorProvider.env(); //Define the provided
  anchor.setProvider(provider);

  console.log("Cluster:", provider.connection.rpcEndpoint);
  const program = anchor.workspace.favoriteProgram as Program<FavoriteProgram>;

  it("Is initialized!", async () => {
    // Add your test here.

    const tx = await program.methods.setFavorites(color,hobbies,number).rpc();
    console.log("Your transaction signature", tx);
  });
});
