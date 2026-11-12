/**
 * Trình quản lý trạng thái âm thanh toàn hệ thống (Global Sound State)
 */
export function isSoundEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  const stored = localStorage.getItem('sogia_sound_enabled');
  return stored === null ? true : stored === 'true';
}

export function setSoundEnabled(enabled: boolean) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('sogia_sound_enabled', enabled ? 'true' : 'false');
  window.dispatchEvent(new CustomEvent('sogia_sound_changed', { detail: { enabled } }));
}

/**
 * Bộ tổng hợp âm thanh chuông "tính ting" thông báo sử dụng Web Audio API
 * Tự động tạo hai sóng âm hài hòa (sine wave) trong trẻo, êm tai, không giật lag
 * Hoạt động mượt mà trên mọi trình duyệt mà không cần tải file MP3 ngoài
 */
export function playChimeSound() {
  if (typeof window === 'undefined') return;
  if (!isSoundEnabled()) return;

  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    const now = ctx.currentTime;

    // Nốt 1 ("Tính"): C6 (1046.5 Hz) ngân vang thanh thoát
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(1046.5, now);
    gain1.gain.setValueAtTime(0.09, now);
    gain1.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.3);

    // Nốt 2 ("Ting"): E6 (1318.5 Hz) xuất hiện sau 70ms tạo cảm giác thông báo vui tươi
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(1318.5, now + 0.07);
    gain2.gain.setValueAtTime(0.12, now + 0.07);
    gain2.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.07);
    osc2.stop(now + 0.42);
  } catch (err) {
    // Trình duyệt có thể hạn chế âm thanh nếu chưa có tương tác từ người dùng
    console.debug('[AudioChime] Silent notice', err);
  }
}
