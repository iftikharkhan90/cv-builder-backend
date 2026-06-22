// PM2 process config for production (no Docker). Run on the Droplet with:
//   cd /var/www/resumai/backend && pm2 start ecosystem.config.cjs --env production
// PM2 keeps the API alive across crashes/reboots and runs it in cluster mode so it
// uses all CPU cores (the API is stateless, so clustering is safe).
module.exports = {
  apps: [
    {
      name: 'resumai-api',
      script: 'dist/server.js',
      instances: 'max', // one worker per CPU core
      exec_mode: 'cluster',
      env_production: {
        NODE_ENV: 'production',
      },
      max_memory_restart: '400M',
    },
  ],
};
