const http = require('http');

function testLogin(email, password, port = 4000) {
  const body = JSON.stringify({ email, password });
  const req = http.request({
    hostname: 'localhost', port, path: '/api/auth/login', method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) },
  }, res => {
    let d = '';
    res.on('data', c => d += c);
    res.on('end', () => {
      console.log('HTTP STATUS:', res.statusCode);
      try {
        const j = JSON.parse(d);
        console.log('success:', j.success);
        console.log('message:', j.message);
        if (j.data?.user) console.log('role:', j.data.user.role);
        if (j.errors) console.log('errors:', j.errors);
      } catch { console.log('RAW:', d); }
    });
  });
  req.on('error', e => console.log('CONNECT ERROR:', e.message, '— Is the backend running on port', port, '?'));
  req.write(body);
  req.end();
}

console.log('Testing admin login...');
testLogin('admin@campus360.edu', 'Admin@123456');

setTimeout(() => {
  console.log('\nTesting student login...');
  testLogin('alice@student.campus360.edu', 'Student@123');
}, 1000);
