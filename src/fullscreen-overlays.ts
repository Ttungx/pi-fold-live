import * as core from '@earendil-works/pi-coding-agent';
import * as nativeTui from '@earendil-works/pi-tui';
const { TuiAltScreen } = nativeTui;
import { chainNativeMethod } from './native-method-chain.ts';

const promptZones = /\x1b\]133;[ABC](?:\x07|\x1b\\)/g;

/** Pi fullscreen output retains prompt markers after layout padding. Pi before
 * 1.6 also skipped overlay composition on image anchors, so legacy hosts need
 * Kitty anchors suppressed while an overlay is visible. Pi 1.6+ removes and
 * restores intersecting image placements natively; keep source rows, layout
 * metadata, and settings intact.
 */
export function supportsOverlayHost(tui: any): boolean {
  if (!['regular', 'fullscreen'].includes(tui?.mode) || typeof tui.compositeOverlays !== 'function'
    || typeof tui.hasOverlay !== 'function' || !tui.terminal) return false;
  if (tui.mode === 'fullscreen' && typeof tui.prepareKittyScreen !== 'function') return false;
  const proto = tui.mode === 'regular' ? TuiAltScreen?.prototype : Object.getPrototypeOf(tui);
  return typeof proto?.compositeOverlays === 'function' && typeof proto?.prepareKittyScreen === 'function';
}
function versionBefore(version: string, major: number, minor: number, patch: number): boolean {
  const match = /^(\d+)\.(\d+)\.(\d+)/.exec(version ?? '');
  if (!match) return false;
  const parts = match.slice(1).map(Number);
  return parts[0] < major || parts[0] === major && (parts[1] < minor || parts[1] === minor && parts[2] < patch);
}
export function installFullscreenOverlayGuard(tui: any, version = core.VERSION): () => void {
  if (!supportsOverlayHost(tui)) return () => {};
  // UI handles are proxies. Patch the prototype only for this terminal.
  const proto = tui.mode === 'regular' ? TuiAltScreen.prototype as any : Object.getPrototypeOf(tui), terminal = tui.terminal;
  // Pi 1.6 fixed native image hiding/restoration under overlays; older hosts still need the workaround.
  const legacyImages = versionBefore(version, 1, 6, 0);
  const detach = chainNativeMethod(proto, 'compositeOverlays', function(this: any, native, lines: string[], ...args: any[]) {
    if (this.terminal !== terminal || this.mode !== 'fullscreen') return native.call(this, lines, ...args);
    const zones = lines.some(line => line.includes('\x1b]133;'));
    const hideImages = legacyImages && this.imageProtocol === 'kitty' && this.hasOverlay();
    if (!zones && !hideImages) return native.call(this, lines, ...args);
    const base = lines.map(line => {
      const value = zones ? line.replace(promptZones, '') : line;
      return hideImages && value.includes('\x1b_G') ? '' : value;
    });
    return native.call(this, base, ...args);
  });
  return () => { detach(); tui.requestRender?.(); };
}
