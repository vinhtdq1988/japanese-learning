FROM node:22-slim AS build
WORKDIR /app
RUN corepack enable
COPY frontend/package.json frontend/pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY frontend/ ./
# Origin của API khi khác tên miền với client web; rỗng = cùng origin.
ARG VITE_API_ORIGIN=
ENV VITE_API_ORIGIN=$VITE_API_ORIGIN
# false = ẩn lối vào đăng ký; API chặn riêng bằng REGISTRATION_ENABLED.
ARG VITE_REGISTRATION_ENABLED=true
ENV VITE_REGISTRATION_ENABLED=$VITE_REGISTRATION_ENABLED
RUN pnpm build

FROM nginx:1.27-alpine AS http
COPY client/nginx-app.conf /etc/nginx/nginx-app.conf
COPY client/nginx-http.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80

FROM nginx:1.27-alpine AS https
ARG VITE_API_ORIGIN
COPY client/nginx-app.conf /etc/nginx/nginx-app.conf
COPY frontend/nginx-https.conf /etc/nginx/conf.d/default.conf
# CSP dùng chung chỉ cho gọi cùng origin; bản này thêm đúng một origin của API.
RUN test -n "$VITE_API_ORIGIN" \
 && sed -i "s|connect-src 'self'|connect-src 'self' $VITE_API_ORIGIN|" /etc/nginx/nginx-app.conf \
 && grep -qF "connect-src 'self' $VITE_API_ORIGIN;" /etc/nginx/nginx-app.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80 443
