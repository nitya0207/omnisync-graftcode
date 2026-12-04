const http = require('http');

const PORT = 5000;

// Connect to the generated Graft NPM package
let OmniSyncAssistant;

const graftReady = import('@graft/npm-omnisync-graft-receiver')
  .then(({ GraftConfig, OmniSyncAssistant: Assistant }) => {
    GraftConfig.host = 'ws://localhost:8080/ws';
    GraftConfig.stateless = true;

    OmniSyncAssistant = Assistant;

    console.log('Graftcode connected successfully.');
  })
  .catch(error => {
    console.error('Graftcode connection setup failed:', error);
    throw error;
  });

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }

  // Graft welcome method
  if (req.url === '/api/welcome' && req.method === 'GET') {
    (async () => {
      try {
        await graftReady;

        const message = await OmniSyncAssistant.getWelcome();

        res.writeHead(200, {
          'Content-Type': 'application/json'
        });

        res.end(JSON.stringify({ message }));
      } catch (error) {
        console.error('Graft welcome error:', error);

        res.writeHead(500, {
          'Content-Type': 'application/json'
        });

        res.end(JSON.stringify({
          error: 'Graft welcome method failed'
        }));
      }
    })();

    return;
  }

  // Graft message-processing method
  if (req.url === '/api/chat' && req.method === 'POST') {
    let body = '';

    req.on('data', chunk => {
      body += chunk;
    });

    req.on('end', async () => {
      try {
        const { message } = JSON.parse(body);

        if (typeof message !== 'string' || !message.trim()) {
          res.writeHead(400, {
            'Content-Type': 'application/json'
          });

          return res.end(JSON.stringify({
            error: 'Message cannot be empty'
          }));
        }

        await graftReady;

        let result = await OmniSyncAssistant.processMessage(message);


// Convert JSON string into a JavaScript object
if (typeof result === 'string') {
  try {
    result = JSON.parse(result);
  } catch {
    result = {
      reply: result,
      action: null
    };
  }
}

if (!result || typeof result !== 'object') {
  throw new Error('Invalid Graft response');
}
        res.writeHead(200, {
          'Content-Type': 'application/json'
        });

        res.end(JSON.stringify({
          reply: result.reply,
          action: result.action || null
        }));

      } catch (error) {
        console.error('Graft chat error:', error);

        res.writeHead(500, {
          'Content-Type': 'application/json'
        });

        res.end(JSON.stringify({
          error: 'Graft message processing failed'
        }));
      }
    });

    return;
  }

  res.writeHead(404, {
    'Content-Type': 'application/json'
  });

  res.end(JSON.stringify({
    message: 'Route not found'
  }));
});

server.listen(PORT, () => {
  console.log(`OmniSync backend running at http://localhost:${PORT}`);
});