const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const requiredVars = ['MONGO_URI', 'JWT_SECRET'];

const checkEnv = () => {
  const missing = requiredVars.filter(key => !process.env[key]);
  if (missing.length > 0) {
    console.error(`ERROR: Missing required environment variables: ${missing.join(', ')}`);
    process.exit(1);
  }
};

module.exports = { checkEnv };
