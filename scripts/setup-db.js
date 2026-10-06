#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🚀 Setting up database configuration...\n');

// Check if .env exists
const envPath = path.join(process.cwd(), '.env');
const envExamplePath = path.join(process.cwd(), '.env.example');

if (!fs.existsSync(envPath)) {
  if (fs.existsSync(envExamplePath)) {
    console.log('📋 Copying .env.example to .env...');
    fs.copyFileSync(envExamplePath, envPath);
    console.log('✅ Created .env file from .env.example');
  } else {
    console.log('📝 Creating .env file...');
    const envContent = `# Database Configuration
# Replace with your actual database URL
DATABASE_URL=postgresql://username:password@localhost:5432/procure_accounts

# Alternative: For Neon Database (recommended for production)
# DATABASE_URL=postgresql://username:password@ep-xxx.us-east-1.aws.neon.tech/neondb?sslmode=require

# Alternative: For local development with Docker
# DATABASE_URL=postgresql://postgres:password@localhost:5432/procure_accounts

# Server Configuration
PORT=3000
NODE_ENV=development`;
    
    fs.writeFileSync(envPath, envContent);
    console.log('✅ Created .env file with default configuration');
  }
} else {
  console.log('✅ .env file already exists');
}

console.log('\n📖 Next steps:');
console.log('1. Update the DATABASE_URL in .env with your actual database credentials');
console.log('2. For local development, you can use: DATABASE_URL=postgresql://postgres:password@localhost:5432/procure_accounts');
console.log('3. For production, consider using Neon Database or another PostgreSQL service');
console.log('4. Run "npm run dev" to start the server');

console.log('\n🎉 Database setup complete!');
