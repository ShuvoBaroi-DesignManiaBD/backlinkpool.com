const http = require('http');

console.log('Starting request...');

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
  });
});

req.on('error', (e) => {
  console.error(`problem with request: ${e.message}`);
});

req.end();
console.log('Request sent.');
