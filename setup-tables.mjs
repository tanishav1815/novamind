import postgres from 'postgres';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env.local' });

const POSTGRES_URL = process.env.POSTGRES_URL;

if (!POSTGRES_URL) {
  console.error('❌ POSTGRES_URL is not defined in .env.local');
  process.exit(1);
}

console.log('🔗 Connecting to database...');

const sql = postgres(POSTGRES_URL);

async function addMissingTables() {
  try {
    console.log('📝 Creating Message_v2 table...');
    await sql`
      CREATE TABLE IF NOT EXISTS "Message_v2" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
        "chatId" uuid NOT NULL REFERENCES "Chat"("id"),
        "role" varchar NOT NULL,
        "parts" json NOT NULL,
        "attachments" json NOT NULL,
        "createdAt" timestamp NOT NULL
      )
    `;
    console.log('✅ Message_v2 table created');

    console.log('📝 Creating Vote_v2 table...');
    await sql`
      CREATE TABLE IF NOT EXISTS "Vote_v2" (
        "chatId" uuid NOT NULL REFERENCES "Chat"("id"),
        "messageId" uuid NOT NULL REFERENCES "Message_v2"("id"),
        "isUpvoted" boolean NOT NULL,
        PRIMARY KEY ("chatId", "messageId")
      )
    `;
    console.log('✅ Vote_v2 table created');

    console.log('📝 Creating Stream table...');
    await sql`
      CREATE TABLE IF NOT EXISTS "Stream" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
        "chatId" uuid NOT NULL REFERENCES "Chat"("id"),
        "createdAt" timestamp NOT NULL
      )
    `;
    console.log('✅ Stream table created');

    console.log('\n🎉 All tables created successfully!');
    console.log('\n📋 Summary:');
    console.log('  ✅ Message_v2 - Stores chat messages');
    console.log('  ✅ Vote_v2 - Stores message votes');
    console.log('  ✅ Stream - Stores streaming sessions');
    console.log('\n🚀 You can now use the chat application!');
    
  } catch (error) {
    console.error('❌ Error creating tables:', error);
    throw error;
  } finally {
    await sql.end();
  }
}

addMissingTables()
  .then(() => {
    console.log('\n✨ Database setup complete!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Setup failed:', error.message);
    process.exit(1);
  });
