import 'dart:async';
import 'dart:js_interop';
import 'dart:typed_data';

import 'package:flutter/services.dart' show rootBundle;
import 'package:web/web.dart' as web;

import '../platform.dart';

/// `SoundPlayer` trên Web Audio (spec 005, FR-024/FR-025).
///
/// Tệp WAV lấy từ `assets/sounds/` qua `rootBundle` (cùng origin nên không đổi CSP) và được giải mã MỘT lần,
/// giữ `AudioBuffer` cho các lần phát sau. `prime()` tạo/`resume()` ngữ cảnh âm thanh ngay trong thao tác
/// người học để vượt chính sách tự phát của trình duyệt (Safari chặt nhất). MỌI lỗi (bị chặn, giải mã hỏng,
/// thiết bị tắt tiếng) được nuốt êm, không hiện cho người học.
class WebSoundPlayer implements SoundPlayer {
  WebSoundPlayer() {
    _onVisibilityChange = ((web.Event _) {
      if (web.document.hidden) unawaited(stopAll());
    }).toJS;
    web.document.addEventListener('visibilitychange', _onVisibilityChange);
  }

  static const _idleTimeout = Duration(seconds: 5);

  static const Map<SoundCue, String> _assets = <SoundCue, String>{
    SoundCue.correct: 'assets/sounds/correct.wav',
    SoundCue.incorrect: 'assets/sounds/incorrect.wav',
    SoundCue.streak: 'assets/sounds/streak.wav',
    SoundCue.achievement: 'assets/sounds/achievement.wav',
    SoundCue.dayComplete: 'assets/sounds/day_complete.wav',
  };

  web.AudioContext? _context;
  web.AudioBufferSourceNode? _current;
  late final JSFunction _onVisibilityChange;
  Timer? _idleTimer;
  bool _suspendRequested = false;
  bool _disposed = false;
  final Map<SoundCue, Future<web.AudioBuffer?>> _buffers =
      <SoundCue, Future<web.AudioBuffer?>>{};

  /// Tăng mỗi lần `play`/`stopAll`; lần `play` đến sau thay thế lần trước ngay cả khi lần trước còn đang
  /// chờ giải mã (FR-005: trả lời dồn dập thì cue sau thay cue trước).
  int _token = 0;

  web.AudioContext _ensureContext() => _context ??= web.AudioContext();

  Future<void> _resume(web.AudioContext context) async {
    // suspend() đổi trạng thái bất đồng bộ. Xếp resume sau nó nếu một cue mới vừa đến.
    if (context.state == 'running' && !_suspendRequested) return;
    _suspendRequested = false;
    await context.resume().toDart;
  }

  Future<void> _suspend(web.AudioContext context) async {
    if (_suspendRequested) return;
    _suspendRequested = true;
    try {
      await context.suspend().toDart;
    } catch (_) {
      // Trình duyệt có thể đã ngắt hoặc đóng ngữ cảnh.
    }
  }

  void _armIdleTimeout() {
    _idleTimer?.cancel();
    _idleTimer = Timer(_idleTimeout, () => unawaited(stopAll()));
  }

  @override
  Future<void> prime() async {
    if (_disposed || web.document.hidden) return;
    if (_current == null) _armIdleTimeout();
    try {
      await _resume(_ensureContext());
    } catch (_) {
      // Nuốt êm: âm thanh chỉ là phần thưởng thêm (FR-024).
    }
  }

  Future<web.AudioBuffer?> _bufferFor(web.AudioContext context, SoundCue cue) {
    return _buffers.putIfAbsent(cue, () async {
      try {
        final data = await rootBundle.load(_assets[cue]!);
        // Sao chép đúng đoạn dữ liệu: `decodeAudioData` lấy quyền sở hữu (làm rỗng) bộ đệm truyền vào.
        final bytes = Uint8List.fromList(
          data.buffer.asUint8List(data.offsetInBytes, data.lengthInBytes),
        );
        return await context.decodeAudioData(bytes.buffer.toJS).toDart;
      } catch (_) {
        _buffers.remove(cue); // Cho phép thử lại ở lần sau.
        return null;
      }
    });
  }

  @override
  Future<void> play(SoundCue cue) async {
    if (_disposed || web.document.hidden) return;
    final token = ++_token;
    _stopCurrent();
    _armIdleTimeout();
    try {
      final context = _ensureContext();
      await _resume(context);
      if (token != _token) return;
      final buffer = await _bufferFor(context, cue);
      // Đã có lần phát/dừng mới hơn trong lúc chờ: bỏ lần này.
      if (token != _token) return;
      if (buffer == null) {
        await stopAll();
        return;
      }
      final source = context.createBufferSource();
      _current = source;
      source.buffer = buffer;
      source.onended = ((web.Event _) {
        if (token != _token) return;
        _current = null;
        source.onended = null;
        source.disconnect();
        unawaited(_suspend(context));
      }).toJS;
      source.connect(context.destination);
      source.start();
      _idleTimer?.cancel();
    } catch (_) {
      // Nuốt êm (FR-024).
      if (token == _token) await stopAll();
    }
  }

  @override
  Future<void> stopAll() async {
    _token++;
    _idleTimer?.cancel();
    _stopCurrent();
    final context = _context;
    if (context != null) await _suspend(context);
  }

  void _stopCurrent() {
    final source = _current;
    _current = null;
    if (source == null) return;
    source.onended = null;
    try {
      source.stop();
    } catch (_) {}
    source.disconnect();
  }

  void dispose() {
    _disposed = true;
    _token++;
    web.document.removeEventListener('visibilitychange', _onVisibilityChange);
    _idleTimer?.cancel();
    _stopCurrent();
    final context = _context;
    _context = null;
    if (context != null) unawaited(_close(context));
  }

  Future<void> _close(web.AudioContext context) async {
    try {
      await context.close().toDart;
    } catch (_) {}
  }
}
