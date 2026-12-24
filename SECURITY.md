# Security & Privacy Policy

## 🔒 Commitment to Privacy and Security

Android DEX is designed from the ground up to respect user privacy and guarantee absolute data sovereignty. Because Android DEX interacts directly with personal mobile devices, all security and privacy guarantees are strictly enforced at the architectural level.

---

## 🛡️ Core Security & Privacy Principles

### 1. 100% Local Data Processing
* All video mirroring, audio streaming, touch/keyboard input emulation, clipboard synchronization, and notification handling are executed **strictly locally** between your desktop computer and your connected Android device.
* Nothing from your phone or computer is sent to us or to a cloud.

### 2. Zero Data Collection & Zero Telemetry
* Android DEX contains **no tracking, telemetry, diagnostics, or data collection** mechanisms.
* The application does not collect, record, harvest, or store:
  * Personal identifiers or account details
  * Keystrokes, mouse movements, or inputs
  * Screen contents, photos, or media files
  * App usage statistics or connected device serials
  * Network traffic or browsing history

### 3. No Cloud Connection
* Android DEX has **no** server, cloud database or analytics backend, and works without an internet connection.
* It only goes online to look for a new version on GitHub, to show the weather on the phone-style home screen (ipapi.co and Open-Meteo), and for pages you open yourself.
* The full list is in the [privacy policy](https://shrey113.github.io/Android-Dex/privacy.html).

### 4. Direct ADB Protocol
* Device communication relies exclusively on standard, authenticated **Android Debug Bridge (ADB)** protocols and local companion services over a physical USB cable or private local Wi-Fi network.
* Pairing and device authorizations are protected by Android's native RSA key authentication prompts on your device screen.

---

## ⚠️ Official Releases & Download Safety

To protect your system against malware and tampering:
* Only download releases from the official GitHub repository (<https://github.com/Shrey113/Android-Dex/releases>) or from the [Microsoft Store](https://apps.microsoft.com/detail/9PMDXJ9L6T2Z).
* Android DEX is **never** officially distributed through third-party download portals, mirrors, or wrapped installers.

---

## 🐛 Reporting a Security Vulnerability

If you discover a potential security issue or vulnerability:
1. Please open a private security advisory or contact the maintainer directly via GitHub at [@Shrey113](https://github.com/Shrey113).
2. Please provide a detailed description of the issue, affected versions, and steps to reproduce.
