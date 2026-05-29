# Canvas Fingerprint Defender

Canvas fingerprinting is widely used to track users across websites by generating a unique browser signature. Completely blocking canvas APIs can break websites, graphics rendering, captchas, charts, and browser functionality.

This extension takes a smarter privacy-focused approach by slightly modifying the real canvas fingerprint instead of blocking it entirely.

Every time you reload a page or visit a website, the extension injects subtle randomized noise into canvas extraction methods, causing websites to receive a different fingerprint each session while preserving normal browser behavior.

The spoofing is lightweight, stealthy, and designed to avoid breaking websites or triggering common fingerprinting detection mechanisms.

## Features

* Dynamic canvas fingerprint spoofing
* New fake fingerprint on every page reload
* Lightweight noise injection instead of blocking
* Preserves website compatibility
* Stealth proxy-based API patching
* Native function masking
* WebGL fingerprint protection
* Audio fingerprint randomization
* ClientRects spoofing
* OffscreenCanvas support
* Stack trace cleaning
* Chrome + Firefox support
* No configuration required
* Zero tracking
* Fully local processing

## Protection Includes

* Canvas Fingerprinting
* WebGL Fingerprinting
* AudioContext Fingerprinting
* ClientRects Fingerprinting
* Navigator Hardware Detection
* Screen Property Detection
* OffscreenCanvas Detection

## How It Works

The extension intercepts browser fingerprinting APIs such as:

* `HTMLCanvasElement.toDataURL`
* `HTMLCanvasElement.toBlob`
* `CanvasRenderingContext2D.getImageData`

Before websites can read the canvas data, the extension injects tiny randomized pixel noise into the image buffer. This changes the resulting fingerprint hash while keeping the visual rendering nearly identical to the human eye.

Instead of returning a blocked or empty fingerprint, websites receive a realistic but slightly modified fingerprint value.

## Why This Approach Is Better

Traditional canvas blockers often:

* Break websites
* Trigger anti-bot systems
* Return suspicious empty values
* Are easily detected

Canvas Fingerprint Defender instead:

* Preserves rendering behavior
* Returns valid-looking fingerprints
* Reduces stable tracking
* Minimizes detection risk
* Maintains browser compatibility

## Installation

### Chrome / Chromium

1. Open:

   * `chrome://extensions`

2. Enable:

   * Developer Mode

3. Click:

   * Load Unpacked

4. Select the extension folder

### Firefox

1. Open:

   * `about:debugging`

2. Click:

   * This Firefox

3. Click:

   * Load Temporary Add-on

4. Select `manifest.firefox.json`

## Testing

You can test fingerprint rotation using:

* BrowserLeaks
* CreepJS
* Pixelscan

Every refresh should produce a different fingerprint hash.

## Important Notes

This extension improves privacy but does not provide complete anonymity.

Modern fingerprinting systems may still use:

* Fonts
* GPU data
* TLS fingerprints
* Browser timing
* WebRTC
* Sensor APIs
* Hardware entropy
* Behavioral analysis

The goal is to reduce tracking consistency and increase entropy without breaking websites.

## License

MIT License
