const DRAWER_SETTINGS_KEY = 'inkaran_cash_drawer_settings';

const DEFAULT_SETTINGS = {
  autoOpenOnBill: true,
  baudRate: 9600,
  drawerPin: 'both', // 'both' | 'pin2' | 'pin5'
};

// Standard ESC/POS DK-kick commands for Xprinter XP-80T (ESC p m t1 t2)
const ESCPOS_PIN2 = new Uint8Array([0x1b, 0x70, 0x00, 0x3c, 0x78]);
const ESCPOS_PIN5 = new Uint8Array([0x1b, 0x70, 0x01, 0x3c, 0x78]);

let activePort = null;
let lastAutoKickedBillId = null;
let lastAutoKickTime = 0;

export function getCashDrawerSettings() {
  try {
    const raw = localStorage.getItem(DRAWER_SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveCashDrawerSettings(nextSettings) {
  const merged = { ...getCashDrawerSettings(), ...nextSettings };
  try {
    localStorage.setItem(DRAWER_SETTINGS_KEY, JSON.stringify(merged));
  } catch {
    // Ignore storage errors
  }
  return merged;
}

export function isWebSerialSupported() {
  return typeof navigator !== 'undefined' && 'serial' in navigator;
}

export async function getAuthorizedDrawerPort() {
  if (!isWebSerialSupported()) return null;
  if (activePort) return activePort;
  const ports = await navigator.serial.getPorts();
  if (ports.length > 0) {
    activePort = ports[0];
    return activePort;
  }
  return null;
}

export async function connectCashDrawerPort() {
  if (!isWebSerialSupported()) {
    throw new Error('Web Serial is only supported in Chrome or Edge over HTTPS.');
  }
  const port = await navigator.serial.requestPort();
  activePort = port;
  return port;
}

export async function disconnectCashDrawerPort() {
  if (activePort) {
    try {
      if (activePort.readable || activePort.writable) {
        await activePort.close();
      }
    } catch {
      // Ignore close errors
    }
    try {
      if (typeof activePort.forget === 'function') {
        await activePort.forget();
      }
    } catch {
      // Ignore forget errors
    }
    activePort = null;
  }
}

function buildKickPayload(drawerPin) {
  if (drawerPin === 'pin2') return ESCPOS_PIN2;
  if (drawerPin === 'pin5') return ESCPOS_PIN5;
  const combined = new Uint8Array(ESCPOS_PIN2.length + ESCPOS_PIN5.length);
  combined.set(ESCPOS_PIN2, 0);
  combined.set(ESCPOS_PIN5, ESCPOS_PIN2.length);
  return combined;
}

/**
 * Sends an ESC/POS cash drawer open pulse to a paired Web Serial COM port.
 * Returns { sent: boolean, reason?: string }.
 */
export async function sendCashDrawerKick(overrideSettings = null) {
  if (!isWebSerialSupported()) {
    return { sent: false, reason: 'web-serial-unsupported' };
  }

  const port = await getAuthorizedDrawerPort();
  if (!port) {
    return { sent: false, reason: 'no-port-paired' };
  }

  const settings = overrideSettings || getCashDrawerSettings();
  const baudRate = Number(settings.baudRate) || 9600;
  const payload = buildKickPayload(settings.drawerPin);

  let openedHere = false;
  if (!port.writable) {
    await port.open({ baudRate });
    openedHere = true;
  }

  const writer = port.writable.getWriter();
  try {
    await writer.write(payload);
  } finally {
    writer.releaseLock();
    if (openedHere) {
      try {
        await port.close();
      } catch {
        // Ignore close errors
      }
    }
  }

  return { sent: true };
}

/**
 * Non-blocking auto-trigger called when a bill is completed or printed.
 * Silently no-ops if using Windows POS80 driver mode (no Web Serial COM port paired).
 */
export async function autoKickCashDrawer(billKey = '') {
  const settings = getCashDrawerSettings();
  if (!settings.autoOpenOnBill) return { sent: false, reason: 'auto-open-disabled' };

  const now = Date.now();
  if (billKey && billKey === lastAutoKickedBillId && now - lastAutoKickTime < 15000) {
    return { sent: false, reason: 'recently-kicked' };
  }

  try {
    const result = await sendCashDrawerKick(settings);
    if (result.sent && billKey) {
      lastAutoKickedBillId = billKey;
      lastAutoKickTime = now;
    }
    return result;
  } catch {
    return { sent: false, reason: 'kick-failed' };
  }
}
