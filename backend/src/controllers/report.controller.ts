import { Request, Response } from 'express';
import { prisma } from '../index';

export const getTrustReport = async (req: Request, res: Response) => {
  try {
    const { repoId } = req.params;

    const repository = await prisma.repository.findUnique({
      where: { id: repoId },
      include: {
        commits: {
          orderBy: { date: 'desc' },
          take: 100 // limit to recent 100 for performance
        },
        scans: {
          orderBy: { createdAt: 'desc' },
          take: 1
        }
      }
    });

    if (!repository) {
      return res.status(404).json({ error: 'Repository not found' });
    }

    const totalCommits = await prisma.commit.count({ where: { repositoryId: repoId } });
    const signedCommits = await prisma.commit.count({ where: { repositoryId: repoId, isSigned: true } });
    const validCommits = await prisma.commit.count({ where: { repositoryId: repoId, isValid: true } });

    res.status(200).json({
      repository,
      stats: {
        totalCommits,
        signedCommits,
        validCommits,
        trustPercentage: totalCommits > 0 ? (validCommits / totalCommits) * 100 : 0
      }
    });
  } catch (error) {
    console.error("Report error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const getContributors = async (req: Request, res: Response) => {
  try {
    const { repoId } = req.params;

    const contributors = await prisma.contributor.findMany({
      where: {
        commits: { some: { repositoryId: repoId } }
      },
      include: {
        commits: {
          where: { repositoryId: repoId },
          select: {
            isValid: true,
            isSigned: true
          }
        }
      }
    });
    
    // Calculate fresh trust scores and format data
    const formattedContributors = contributors.map(contributor => {
      const totalCommits = contributor.commits.length;
      const validCommits = contributor.commits.filter(c => c.isValid).length;
      const signedCommits = contributor.commits.filter(c => c.isSigned).length;
      const trustScore = totalCommits > 0 ? (validCommits / totalCommits) * 100 : 0;
      
      return {
        id: contributor.id,
        name: contributor.name,
        email: contributor.email,
        trustScore: Math.round(trustScore * 10) / 10, // Round to 1 decimal
        _count: {
          commits: totalCommits
        },
        stats: {
          totalCommits,
          validCommits,
          signedCommits
        }
      };
    });
    
    // Sort by trust score (descending), then by commit count (descending)
    formattedContributors.sort((a, b) => {
      if (Math.abs(a.trustScore - b.trustScore) < 0.1) {
        // If trust scores are very close, sort by commit count
        return b._count.commits - a._count.commits;
      }
      // Otherwise sort by trust score
      return b.trustScore - a.trustScore;
    });

    res.status(200).json({ contributors: formattedContributors });
  } catch (error) {
    console.error("Contributors error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};
