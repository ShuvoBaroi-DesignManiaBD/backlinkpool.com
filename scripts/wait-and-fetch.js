const http = require('http');

function checkServer() {
  const options = {
    hostname: 'localhost',
    port: 3001,
    path: '/api/test-analyze?domain=ahrefs.com',
    method: 'GET',
  };

  const req = http.request(options, (res) => {
    console.log(`STATUS: ${res.statusCode}`);
    res.setEncoding('utf8');
    let data = '';
    res.on('data', (chunk) => {
      data += chunk;
    });
    res.on('end', () => {
      console.log('BODY: ' + data);
      process.exit(0); // Success
    });
  });

  req.on('error', (e) => {
    // console.log(`Waiting for server... (${e.message})`);
    setTimeout(checkServer, 2000); // Retry in 2s
  });

  req.end();
}

console.log('Waiting for server on port 3001...');
checkServer();

// Timeout after 60s
setTimeout(() => {
  console.error('Timeout waiting for server.');
  process.exit(1);
}, 60000);
