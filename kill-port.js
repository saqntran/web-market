// Kill process on port 3000
const { exec } = require('child_process');
const port = process.argv[2] || 3000;

console.log(`🔍 Đang tìm process trên port ${port}...`);

// For Windows
if (process.platform === 'win32') {
  exec(`netstat -ano | findstr :${port}`, (error, stdout) => {
    if (stdout) {
      const lines = stdout.trim().split('\n');
      const pids = new Set();
      
      lines.forEach(line => {
        const parts = line.trim().split(/\s+/);
        const pid = parts[parts.length - 1];
        if (pid && !isNaN(pid)) {
          pids.add(pid);
        }
      });
      
      if (pids.size > 0) {
        console.log(`⚠️  Tìm thấy ${pids.size} process đang sử dụng port ${port}`);
        pids.forEach(pid => {
          console.log(`🔪 Đang kill process ${pid}...`);
          exec(`taskkill /PID ${pid} /F`, (err) => {
            if (err) {
              console.log(`❌ Không thể kill process ${pid}`);
            } else {
              console.log(`✅ Đã kill process ${pid}`);
            }
          });
        });
        
        setTimeout(() => {
          console.log(`\n✨ Port ${port} đã được giải phóng!`);
          console.log(`💡 Bây giờ bạn có thể chạy: npm start`);
        }, 1000);
      } else {
        console.log(`✅ Port ${port} đang trống`);
      }
    } else {
      console.log(`✅ Port ${port} đang trống`);
    }
  });
} else {
  // For Linux/Mac
  exec(`lsof -ti:${port}`, (error, stdout) => {
    if (stdout) {
      const pids = stdout.trim().split('\n');
      console.log(`⚠️  Tìm thấy ${pids.length} process đang sử dụng port ${port}`);
      
      pids.forEach(pid => {
        console.log(`🔪 Đang kill process ${pid}...`);
        exec(`kill -9 ${pid}`, (err) => {
          if (err) {
            console.log(`❌ Không thể kill process ${pid}`);
          } else {
            console.log(`✅ Đã kill process ${pid}`);
          }
        });
      });
      
      setTimeout(() => {
        console.log(`\n✨ Port ${port} đã được giải phóng!`);
        console.log(`💡 Bây giờ bạn có thể chạy: npm start`);
      }, 1000);
    } else {
      console.log(`✅ Port ${port} đang trống`);
    }
  });
}
