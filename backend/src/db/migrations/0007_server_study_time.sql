-- Mốc hoạt động do máy chủ ghi. Phiên cũ bắt đầu đo từ lần tương tác tiếp theo.
ALTER TABLE lesson_sessions ADD COLUMN last_activity_at timestamptz;
