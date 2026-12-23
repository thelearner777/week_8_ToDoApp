const fs = require('node:fs');
const path = require('node:path');
const { randomBytes } = require('node:crypto');
const dotenv = require('dotenv');

// Generate a private, persistent local development configuration.
// A manually configured MongoDB URI or JWT secret is never copied from another project.
function loadEnv(file = path.join(__dirname, '..', '.env')) {
  if (!fs.existsSync(file)) {
    const secret = randomBytes(48).toString('hex');
    const settings = [
      'PORT=5000',
      'MONGO_URI=mongodb://127.0.0.1:27017/taskdb',
      'JWT_SECRET=' + secret,
      'CLIENT_URL=http://localhost:5173',
      ''
    ].join('\n');
    // Exclusive creation prevents overwriting an existing configuration.
    try {
      fs.writeFileSync(file, settings, { flag: 'wx', mode: 0o600 });
      console.log('Created private server/.env configuration.');
    } catch (error) {
      if (error.code !== 'EEXIST') throw error;
    }
  }

  const raw = fs.readFileSync(file, 'utf8');
  const settings = dotenv.parse(raw);
  const placeholder = !settings.JWT_SECRET || settings.JWT_SECRET.startsWith('replace_with_');
  if (placeholder && !process.env.JWT_SECRET) {
    const line = 'JWT_SECRET=' + randomBytes(48).toString('hex');
    const updated = /^\s*JWT_SECRET\s*=.*$/m.test(raw)
      ? raw.replace(/^\s*JWT_SECRET\s*=.*$/m, line)
      : raw.trimEnd() + '\n' + line + '\n';
    fs.writeFileSync(file, updated, { mode: 0o600 });
    console.log('Generated a private JWT secret in server/.env.');
  }

  dotenv.config({ path: file, quiet: true });
  process.env.MONGO_URI ||= 'mongodb://127.0.0.1:27017/taskdb';
  process.env.PORT ||= '5000';
  process.env.CLIENT_URL ||= 'http://localhost:5173';
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32 ||
      process.env.JWT_SECRET.startsWith('replace_with_')) {
    throw new Error('JWT_SECRET must contain at least 32 characters in server/.env.');
  }
}
module.exports = loadEnv;
