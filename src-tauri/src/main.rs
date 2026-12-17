// Unter Windows im Release kein zusätzliches Konsolenfenster öffnen. Nicht entfernen.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    prompt_generator_lib::run()
}
