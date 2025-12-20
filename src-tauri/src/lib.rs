#[tauri::command]
fn get_deepgram_key() -> String {
    std::env::var("DEEPGRAM_API_KEY")
        .unwrap_or_else(|_| "".to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    // Load .env file - ignore errors if file doesn't exist
    let _ = dotenvy::dotenv();
    
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![get_deepgram_key])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}