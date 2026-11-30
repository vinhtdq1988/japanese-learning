import 'dart:async';

import 'package:flutter_riverpod/flutter_riverpod.dart';

/// Giữ một lượt đọc thành công qua lần chuyển màn hình. Lỗi vẫn có thể tải lại ngay.
Future<T> cacheSuccessfulRead<T>(
  Ref ref,
  Future<T> request,
  Duration lifetime,
) async {
  final link = ref.keepAlive();
  Timer? expiry;
  var disposed = false;
  ref.onDispose(() {
    disposed = true;
    expiry?.cancel();
  });
  try {
    final result = await request;
    if (!disposed) expiry = Timer(lifetime, link.close);
    return result;
  } catch (_) {
    if (!disposed) link.close();
    rethrow;
  }
}
