module.exports = {
  apps: [{
    name: 'discord-payment-bot',
    script: './index.js',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '500M',
    env: {
      NODE_ENV: 'production'
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true,
    // Restart Strategien
    exp_backoff_restart_delay: 100,
    max_restarts: 10,
    min_uptime: '10s',
    // Auto-Restart bei Crashes
    autorestart: true,
    // Restart bei zu hohem Memory-Verbrauch
    max_memory_restart: '500M',
    // Cron-basierter täglicher Restart (optional, um 3 Uhr nachts)
    cron_restart: '0 3 * * *',
    // Graceful Shutdown
    kill_timeout: 5000,
    wait_ready: true,
    listen_timeout: 3000
  }]
};
