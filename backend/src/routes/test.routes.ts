import { Router } from 'express';
import { prisma } from '../index';

const router = Router();

// Test endpoint to create a verified commit
router.post('/test-verified-commit', async (req, res) => {
  try {
    // Create test repository
    const repo = await prisma.repository.upsert({
      where: { url: 'test://verified-repo' },
      update: { name: 'Test Verified Repo' },
      create: { name: 'Test Verified Repo', url: 'test://verified-repo' }
    });

    // Create test contributor
    const contributor = await prisma.contributor.upsert({
      where: { email: 'test@example.com' },
      update: { name: 'Test User' },
      create: { name: 'Test User', email: 'test@example.com' }
    });

    // Create verified commit
    await prisma.commit.create({
      data: {
        hash: 'test123verified456',
        message: 'Test verified commit',
        date: new Date(),
        repositoryId: repo.id,
        contributorId: contributor.id,
        isSigned: true,
        isValid: true,
        keyId: 'TEST1234'
      }
    });

    res.json({ message: 'Test verified commit created!' });
  } catch (error) {
    console.error('Test error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update existing commits with signing keys to be valid
router.post('/update-existing-commits', async (req, res) => {
  try {
    // Update all commits that have signing keys but are marked as invalid
    const result = await prisma.commit.updateMany({
      where: {
        keyId: { not: null },
        isSigned: true,
        isValid: false
      },
      data: {
        isValid: true
      }
    });

    res.json({ 
      message: `Updated ${result.count} commits to valid status`,
      updated: result.count 
    });
  } catch (error) {
    console.error('Update error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Recalculate all contributor trust scores
router.post('/recalculate-trust-scores', async (req, res) => {
  try {
    const contributors = await prisma.contributor.findMany({
      include: {
        commits: {
          select: {
            isValid: true,
            repositoryId: true
          }
        }
      }
    });

    let updated = 0;
    for (const contributor of contributors) {
      const totalCommits = contributor.commits.length;
      const validCommits = contributor.commits.filter(c => c.isValid).length;
      const trustScore = totalCommits > 0 ? (validCommits / totalCommits) * 100 : 0;

      await prisma.contributor.update({
        where: { id: contributor.id },
        data: { trustScore }
      });
      
      updated++;
      console.log(`${contributor.name}: ${validCommits}/${totalCommits} = ${trustScore.toFixed(1)}%`);
    }

    res.json({ 
      message: `Recalculated trust scores for ${updated} contributors`,
      updated 
    });
  } catch (error) {
    console.error('Recalculate error:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;