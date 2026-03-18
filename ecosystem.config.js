module.exports = {
  apps: [
    {
      name: 'future-super-vision-api',
      script: './dist/index.js',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'production',
        PORT: 3000
      },
      env_development: {
        NODE_ENV: 'development',
        PORT: 3000
      },
      // 日志配置
      log_file: './logs/combined.log',
      out_file: './logs/out.log',
      error_file: './logs/error.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      // 自动重启
      autorestart: true,
      max_restarts: 10,
      min_uptime: '10s',
      // 内存限制
      max_memory_restart: '500M',
      // 监听文件变化（开发模式）
      watch: false,
      ignore_watch: ['node_modules', 'logs', 'data'],
      // 优雅关闭
      kill_timeout: 5000,
      listen_timeout: 10000
    }
  ]
};
