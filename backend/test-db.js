// Quick database test
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function testDatabase() {
  try {
    console.log('=== DATABASE TEST ===');
    
    // Check total commits
    const totalCommits = await prisma.commit.count();
    console.log(`Total commits in DB: ${totalCommits}`);
    
    // Check signed commits
    const signedCommits = await prisma.commit.count({
      where: { isSigned: true }
    });
    console.log(`Signed commits in DB: ${signedCommits}`);
    
    // Check valid commits
    const validCommits = await prisma.commit.count({
      where: { isValid: true }
    });
    console.log(`Valid commits in DB: ${validCommits}`);
    
    // Show some sample commits
    const sampleCommits = await prisma.commit.findMany({
      take: 5,
      select: {
        hash: true,
        isSigned: true,
        isValid: true,
        keyId: true,
        message: true
      }
    });
    
    console.log('\n=== SAMPLE COMMITS ===');
    sampleCommits.forEach((commit, index) => {
      console.log(`${index + 1}. ${commit.hash.substring(0, 8)}`);
      console.log(`   Message: ${commit.message}`);
      console.log(`   Signed: ${commit.isSigned}`);
      console.log(`   Valid: ${commit.isValid}`);
      console.log(`   Key ID: ${commit.keyId || 'none'}`);
      console.log('---');
    });
    
  } catch (error) {
    console.error('Database test error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testDatabase();