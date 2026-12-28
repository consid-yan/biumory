use crate::error::AppError;
use tauri::{AppHandle, Emitter, Manager, WebviewUrl, WebviewWindowBuilder, Window};

async fn switch_to_mini(app: AppHandle) -> Result<(), AppError> {
    if let Some(main_win) = app.get_webview_window("main") {
        main_win.hide()?;
    }

    if let Some(mini) = app.get_webview_window("mini") {
        mini.show()?;
    } else {
        WebviewWindowBuilder::new(
            &app,
            "mini",
            WebviewUrl::App("index.html#/mini-player".into()),
        )
        .title("Mini Player")
        .inner_size(300.0, 300.0)
        .always_on_top(true)
        .decorations(false)
        .transparent(true)
        .build()?;
    }

    Ok(())
}

async fn switch_to_main(app: AppHandle) -> Result<(), AppError> {
    if let Some(mini_win) = app.get_webview_window("mini") {
        mini_win.close()?;
    }

    if let Some(main_win) = app.get_webview_window("main") {
        main_win.show()?;
        main_win.set_focus()?;
    }

    Ok(())
}

#[tauri::command]
pub async fn toggle_mini_player(app: AppHandle) -> Result<(), AppError> {
    if app.get_webview_window("mini").is_some() {
        switch_to_main(app).await
    } else {
        switch_to_mini(app).await
    }
}

#[tauri::command]
pub fn toggle_maximize_window(window: Window) -> Result<(), AppError> {
    if window.is_maximized()? {
        window.unmaximize()?;
        window.emit("window:unmaximize", ())?;
    } else {
        window.maximize()?;
        window.emit("window:maximize", ())?;
    }

    Ok(())
}
