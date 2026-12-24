> [!WARNING]
> **Official Distribution Only:** This GitHub repository (<https://github.com/Shrey113/Android-Dex>) is the **only official and authorized source** for Android DEX.

# Android DEX

<img src="Data/app_png.png" width="128" height="128" alt="Android DEX" align="right" />

_Transform your Android device into a complete desktop experience._

Android DEX is a free, closed-source desktop application for **Windows, Linux, and macOS** that lets you run Android apps in resizable desktop-style windows, mirror screens, stream per-app audio, manage notifications, control media playback, and game with native keyboard and mouse input — all using high-performance ADB and companion services over USB or Wi-Fi.

<p>
  <img src="https://img.shields.io/badge/Flutter-02569B?style=flat-square&logo=flutter&logoColor=fff" alt="Flutter" />
  <img src="https://img.shields.io/badge/Kotlin-%237F52FF.svg?style=flat-square&logo=kotlin&logoColor=white" alt="Kotlin" />
  <img src="https://img.shields.io/badge/Android-3DDC84?style=flat-square&logo=android&logoColor=white" alt="Android" />
  <img src="https://img.shields.io/badge/License-Closed%20Source-blue?style=flat-square" alt="Closed Source" />
</p>

<a href="https://www.buymeacoffee.com/Shrey113" target="_blank"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" style="height: 60px !important;width: 217px !important;" ></a>

<p align="center">
  <a href="PASTE_YOUR_YOUTUBE_LINK_HERE"><img src="Data/intro_video.jpg" width="800" alt="Watch the AndroidDex intro video on YouTube"></a>
  <br>
  <sub>Click the picture to watch the intro video (46 seconds)</sub>
</p>

---

### Download Android DEX

| Platform | Download |
| :--- | :--- |
| Windows | [Download](https://github.com/Shrey113/Android-Dex/releases/latest/download/Android_Dex_Windows.zip) |
| Linux | [Download](https://github.com/Shrey113/Android-Dex/releases/latest/download/Android_Dex_Linux_x64.zip) |
| macOS | [Download](https://github.com/Shrey113/Android-Dex/releases/latest/download/Android_Dex_macOS.zip) |
| Android phone app | [Download](https://github.com/Shrey113/Android-Dex/releases/latest/download/AndroidDex.apk) |
| Receiver for TV, tablet, or second phone | [Download](https://github.com/Shrey113/Android-Dex/releases/latest/download/AndroidDex_reciver.apk) |
| Receiver for Windows PC | [Download](https://github.com/Shrey113/Android-Dex/releases/latest/download/AndroidDex_Receiver_windows_x64.zip) |

---

### Second Screen for Your Phone

The AndroidDex phone app gives your Android phone a second screen on a TV, PC, tablet, or old phone over Wi-Fi. Your phone's own screen stays free. Control the second screen with your phone as a touchpad, or with a mouse and keyboard.

**Works with**

* Android TV and Google TV
* Windows PC
* Android tablets and other Android phones
* macOS and Linux, with the Android DEX desktop application

**What you need**

* A phone with Android 8 or newer
* The free [Shizuku](https://shizuku.rikka.app/download/) app running on that phone
* Both devices on the same Wi-Fi

**How to start**

1. Open AndroidDex on your phone and start Shizuku.
2. Open AndroidDex Receiver on the other screen. The phone app can install it on a TV or tablet for you.
3. Tap that screen in the list on your phone.

---

## App Preview

<div align="center">

**Desktop Home Interface**
![Home Screen](Data/home_screen.png)

<br>

| ![App List](Data/App_list.png) | ![Multiple Apps](Data/multiple_apps_running.png) |
|:---:|:---:|
| **App Dashboard** | **Multi-App View** |

| ![Media Control](Data/media_control.png) | ![Controller 1](Data/controller_1.png) |
|:---:|:---:|
| **Media Center** | **Android Control** |

| ![Controller 2](Data/controller_2.png) | ![Controller 3](Data/controller_3.png) |
|:---:|:---:|
| **Audio Overlay** | **Media Preferences** |

</div>

---

### Keyboard Shortcuts

Boost your productivity with built-in keyboard shortcuts for the most common actions:

| Shortcut | Action |
| :---: | :--- |
| `Ctrl + G` | Toggle Game Controls / Gaming Mode for current app |
| `Ctrl + F` | Enter / Toggle Fullscreen |
| `Esc` | Exit Fullscreen |
| `Ctrl + Alt + Up` / `Down` | System-level hotkey to Show / Hide Android DEX |
| `Ctrl + Alt + Left` / `Right` | Switch active device / Open device switcher panel |

---

### Gaming Mode (No Emulator Detection)

Experience true desktop-grade gaming with zero emulator detection. Because games execute directly on your physical Android hardware and touch events are passed via low-level native protocols, anti-cheat systems recognize your device as a genuine mobile phone—giving you full access to native mobile lobbies without emulator bans or restrictions.

| Control / Button | Description |
| :--- | :--- |
| **Tap Spot Button** | Single tap or turbo rapid-fire mapped to any keyboard key or mouse click at exact screen coordinates |
| **D-Pad / Joystick** | 8-directional movement (WASD) with adjustable radius, deadzone, sprint zone, and analog smoothing |
| **FPS Mouse Lock & Gyro Aim** | True 360° FPS camera control with cursor locking and gyroscope sensor emulation for precision aiming |
| **Right-Click Aim / ADS** | Dedicated Right-Click trigger for instant Scope / Aim-Down-Sights (ADS) or secondary action toggle |
| **Swipe & Skill Trigger** | Directional swipe gestures, skill casting, and flick mechanics bound to single key presses |
| **Script & Combo Macro** | Multi-step automated touch sequences (tap combos, delays, and directional swipes) mapped to a single key |
| **Game Profile Manager** | Create, save, and auto-load customized control layouts per game with local database storage |

---

### Technologies & Dependencies

Android DEX is a closed-source application built on top of industry-standard open-source libraries and native platform frameworks:

* **[ADB — Android Debug Bridge](https://developer.android.com/tools/releases/platform-tools)** – Core protocol for device communication, wireless pairing, and ADB command execution.
* **[scrcpy](https://github.com/Genymobile/scrcpy)** – High-performance, low-latency screen mirroring and remote input control for Android devices.
* **[Flutter](https://flutter.dev/)** – Cross-platform UI framework used to build the desktop client.
* **[Kotlin](https://kotlinlang.org/)** – Powers the companion Android service, media listener, and settings UI.

> Special thanks to **[rom1v](https://github.com/rom1v)** for their foundational contributions to the open-source ADB and scrcpy ecosystems, which provided critical architectural insights for this project.

---

### Official Documentation & Resources

| Category | Resource |
| :--- | :--- |
| Architectural Design | [Read the Architecture Specs](doc/ARCHITECTURE.md) |
| Boot & Handshake Flow | [View Boot & Initialization Flow](doc/BOOT_FLOW.md) |
| Reconnection System | [View Reconnection & Auto-Healing Guide](doc/RECONNECTION.md) |
| Real-Time Data Model | [Read the Data Model & Telemetry Specs](doc/DATA_MODEL.md) |
| Error & Fallback Handling | [View Error Handling & Diagnostic Reference](doc/ERROR_HANDLING.md) |
| System Modules | [View System Module Directory](doc/MODULES.md) |
| Device Manager | [View Device Manager Reference](doc/DEVICE_MANAGER.md) |
| Security & Privacy Policy | [View Security & Privacy Policy](SECURITY.md) |

---

### Security & Privacy

Your privacy and security are foundational:

* **100% Local Processing:** All screen mirroring, audio streaming, touch/keyboard input, and notification management occur strictly locally between your desktop and your Android device.
* **Zero Data Collection:** Android DEX does **not** collect, track, monitor, or harvest any personal data, keystrokes, device IDs, screen content, or telemetry.
* **No Cloud / Completely Offline:** Android DEX does not communicate with external servers or cloud endpoints. It functions entirely without an internet connection.
* **Direct Local Connection:** All device communication is handled directly through standard ADB over your local USB cable or local Wi-Fi network with zero third-party intermediaries.

See [SECURITY.md](SECURITY.md) for the full Security & Privacy Policy.

---

### License

Android DEX is proprietary, closed-source software. This includes the desktop application, the AndroidDex phone app, and AndroidDex Receiver.

Users may use Android DEX for personal, educational, research, and testing purposes.

Users may create, publish, and share non-commercial videos, tutorials, reviews, demonstrations, screenshots, and other content featuring Android DEX. Such content must not be monetized or used to generate advertising revenue, sponsorship income, affiliate commissions, paid promotions, memberships, donations, or other commercial income.

> [!CAUTION]
> **Strict Prohibition on Monetized Websites & Mirrors:**
> Creating websites, download portals, landing pages, or mirror services to distribute or promote Android DEX for commercial gain (including ad revenue via Google AdSense, banners, popups, paywalls, link shorteners, or paid download gateways) is **strictly prohibited**. Bundling or wrapping Android DEX with third-party installers, download managers, adware, toolbars, or commercial software suites is strictly forbidden.

Redistribution, modification, repackaging, commercial use, commercial distribution, and unauthorized mirroring of Android DEX are prohibited unless explicitly authorized in writing by the copyright holder.

For commercial licensing inquiries or written monetization permissions, please contact [@Shrey113](https://github.com/Shrey113).

Third-party open-source components, including scrcpy, remain subject to their respective licenses.

See [LICENSE](LICENSE), [NOTICE](NOTICE), and [SECURITY.md](SECURITY.md) for complete details.

---

<div align="center">

### Thanks for using Android DEX! 🎉

**Made by [Shrey113](https://github.com/Shrey113)**

</div>
