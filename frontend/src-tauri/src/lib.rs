use std::net::{SocketAddr, TcpStream};
use std::path::PathBuf;
use std::process::{Child, Command};
use std::sync::Mutex;
use std::time::{Duration, Instant};

use tauri::{Manager, RunEvent};

#[cfg(target_os = "windows")]
use std::os::windows::process::CommandExt;

#[cfg(target_os = "windows")]
const CREATE_NO_WINDOW: u32 = 0x0800_0000;

const BACKEND_PORT: u16 = 8000;

struct BackendProcess(Mutex<Option<Child>>);

impl BackendProcess {
    fn stop(&self) {
        if let Ok(mut guard) = self.0.lock() {
            if let Some(mut child) = guard.take() {
                kill_process_tree(&mut child);
            }
        }
    }
}

impl Drop for BackendProcess {
    fn drop(&mut self) {
        self.stop();
    }
}

fn kill_process_tree(child: &mut Child) {
    let pid = child.id();

    // On Windows, PyInstaller --onefile spawns a child Python process under the
    // bootloader; `taskkill /T /F` kills the entire process tree immediately.
    #[cfg(target_os = "windows")]
    {
        let mut kill_cmd = Command::new("taskkill");
        kill_cmd
            .args(["/PID", &pid.to_string(), "/T", "/F"])
            .creation_flags(CREATE_NO_WINDOW);
        let _ = kill_cmd.status();
    }

    let _ = child.kill();
    let _ = child.wait();
}

fn is_backend_listening() -> bool {
    let addr = SocketAddr::from(([127, 0, 0, 1], BACKEND_PORT));
    TcpStream::connect_timeout(&addr, Duration::from_millis(150)).is_ok()
}

fn find_backend_executable() -> Option<PathBuf> {
    let mut candidates: Vec<PathBuf> = Vec::new();

    if let Ok(exe_path) = std::env::current_exe() {
        if let Some(dir) = exe_path.parent() {
            #[cfg(target_os = "windows")]
            {
                candidates.push(dir.join("study-agent-backend.exe"));
                candidates.push(dir.join("study-agent-backend-x86_64-pc-windows-msvc.exe"));
            }
            #[cfg(not(target_os = "windows"))]
            {
                candidates.push(dir.join("study-agent-backend"));
            }
        }
    }

    #[cfg(debug_assertions)]
    {
        let manifest_dir = PathBuf::from(env!("CARGO_MANIFEST_DIR"));
        #[cfg(target_os = "windows")]
        candidates.push(
            manifest_dir
                .join("binaries")
                .join("study-agent-backend-x86_64-pc-windows-msvc.exe"),
        );
    }

    candidates.into_iter().find(|path| path.is_file())
}

fn spawn_backend(data_dir: Option<PathBuf>) -> Option<Child> {
    if is_backend_listening() {
        return None;
    }

    let exe = find_backend_executable()?;
    let mut cmd = Command::new(&exe);
    cmd.env("STUDY_AGENT_HOST", "127.0.0.1")
        .env("STUDY_AGENT_PORT", BACKEND_PORT.to_string())
        .env("STUDY_AGENT_PARENT_PID", std::process::id().to_string());

    if let Some(dir) = data_dir {
        let _ = std::fs::create_dir_all(&dir);
        cmd.env("STUDY_AGENT_DATA_DIR", dir);
    }

    #[cfg(target_os = "windows")]
    {
        cmd.creation_flags(CREATE_NO_WINDOW);
    }

    let mut child = cmd.spawn().ok()?;

    // Wait briefly for the embedded server to bind so initial UI requests succeed
    let deadline = Instant::now() + Duration::from_secs(15);
    while Instant::now() < deadline {
        if is_backend_listening() {
            break;
        }
        if let Ok(Some(_)) = child.try_wait() {
            return None;
        }
        std::thread::sleep(Duration::from_millis(150));
    }

    Some(child)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let app = tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            let data_dir = app
                .path()
                .app_local_data_dir()
                .ok()
                .map(|dir| dir.join("data"));
            let child = spawn_backend(data_dir);
            app.manage(BackendProcess(Mutex::new(child)));
            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("error while building Study Agent");

    app.run(|app_handle, event| match event {
        RunEvent::ExitRequested { .. } | RunEvent::Exit => {
            if let Some(state) = app_handle.try_state::<BackendProcess>() {
                state.stop();
            }
        }
        _ => {}
    });
}
