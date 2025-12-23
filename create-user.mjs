import postgres from 'postgres';
import dotenv from 'dotenv';
import crypto from 'crypto';

// Load environment variables
dotenv.config({ path: '.env.local' });

const POSTGRES_URL = process.env.POSTGRES_URL;

if (!POSTGRES_URL) {
  console.error('❌ POSTGRES_URL is not defined in .env.local');
  process.exit(1);
}

// Simple password hashing (matching the generateHashedPassword function)
function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

console.log('🔗 Connecting to database...');

const sql = postgres(POSTGRES_URL);

// The user ID from the session
const userId = 'bc7c85d5-b159-4db6-9bbd-6ac10289e89f';
const email = 'guest-1766505615407';
const password = hashPassword('guest-password-' + userId);

async function createUser() {
  try {
    console.log('📝 Creating user with ID:', userId);
    console.log('📧 Email:', email);
    
    await sql`
      INSERT INTO "User" (id, email, password)
      VALUES (${userId}, ${email}, ${password})
      ON CONFLICT (id) DO NOTHING
    `;
    
    console.log('✅ User created successfully!');
    console.log('\n🎉 You can now send messages in the chat!');
    console.log('\n📋 Next steps:');
    console.log('1. Refresh your browser');
    console.log('2. Send a message');
    console.log('3. You should get an AI response!');
    
  } catch (error) {
    console.error('❌ Error creating user:', error);
    throw error;
  } finally {
    await sql.end();
  }
}

createUser()
  .then(() => {
    console.log('\n✨ Setup complete!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Setup failed:', error.message);
    process.exit(1);
  });
