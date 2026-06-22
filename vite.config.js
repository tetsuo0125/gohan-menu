import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [react()],
  // 本番ビルド（GitHub Pages）はサブパス配信、開発時はルート
  base: command === 'build' ? '/gohan-menu/' : '/',
  server: {
    host: true,        // 同じWi-Fi上のスマホからもアクセス可能にする
    port: 5180,        // 献立アプリ専用ポート（他プロジェクトとの衝突を防ぐ）
    strictPort: true,  // 5180が使えない場合はエラーで知らせる
  },
}))
