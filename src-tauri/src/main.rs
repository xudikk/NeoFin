// Windows release buildida qo'shimcha konsol oynasi ochilmasin
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    neofin_lib::run()
}
