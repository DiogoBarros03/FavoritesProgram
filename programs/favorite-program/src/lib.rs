use anchor_lang::prelude::*;

declare_id!("EZTK2gEHTm2BRS9rm1nmc73TW2EJPYvVwPZXa2GRfkso"); // Program Data Account addres -> Executable Code stored

#[program]
pub mod favorite_program {
    use super::*;

    pub fn initialize_favorites(ctx: Context<CreateFavorites> ) -> Result<()>{
        Ok(())
    }
    pub fn set_favorites(ctx: Context<SetFavorites>, color: u32, hobbies: Vec<String>, number: u8) -> Result<()> {
        let account = &mut ctx.accounts.favorites;

        account.set_color(color);
        account.set_hobbies(hobbies);
        account.set_number(number);

        msg!("Greetings from: {:?}", ctx.program_id);
        Ok(())
    }

}

#[derive(Accounts)]
pub struct CreateFavorites<'info> { 
    // ✅ This is an "Accounts Context" struct.
    // It describes which accounts must be passed to the instruction.
    // Anchor uses this to validate + set up accounts during `set_favorites`.
    #[account(
    init,
    payer = signer,
    space = 8 + Favorites::INIT_SPACE,
    seeds = [b"favorites", b"extra-seed-to-be-secure".as_ref(),signer.key().as_ref()], //Pubkey.  b"" is the size of &[u8; N], and seeds tries to match all values into one. Use .as_ref in each b"" to use any secret value string.
    bump
)] // Anchor adds the program_id by itself -> PDA (favorites + useraddress + program_od)
    pub favorites: Account<'info,Favorites>,

    #[account(mut)]
    pub signer: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct SetFavorites<'info> {
    // This is the PDA (Program Derived Address) account that stores the user's favorites.
    // - It must already exist (we created it during initialize).
    // - `mut` means we can modify its data.
    // - `seeds` + `bump` ensure the account address matches the expected PDA derived by the program.
    #[account(
        mut,
        seeds = [b"favorites", b"extra-seed-to-be-secure".as_ref(), signer.key().as_ref()],
        bump
    )]
    pub favorites: Account<'info, Favorites>,

    // The user who owns this favorites account.
    // Must sign the transaction (Signer<'info>) to authorize updates.
    pub signer: Signer<'info>,
}

#[account]
#[derive(InitSpace)] 
pub struct Favorites { // This data account that program is creating

    color: u32 ,// Hexadecimal maximo 8 bytes
    #[max_len(5,100)] // Max 5 itmes each 100 chars
    hobbies: Vec<String>,
    number: u8 

}

impl Favorites{
    pub fn new(color: u32, hobbies: Vec<String>, number: u8) -> Self{
        Self { color, hobbies, number }
    }

    pub fn set_color(&mut self, color: u32){
        self.color = color;
    }

    pub fn set_hobbies(&mut self, hobbies: Vec<String>){
        self.hobbies = hobbies;
    }

    pub fn set_number(&mut self, number: u8){
        self.number = number;
    }
}
