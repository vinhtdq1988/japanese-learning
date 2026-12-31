/** Cờ lúc build: `VITE_REGISTRATION_ENABLED=false` ẩn mọi lối vào đăng ký. API tự chặn riêng. */
export const registrationEnabled = import.meta.env.VITE_REGISTRATION_ENABLED !== 'false';
