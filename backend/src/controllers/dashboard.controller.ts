import { Request, Response } from 'express';
import { prisma } from '../index';

export const getDashboardStats = async (req: Request, res: Response) => {
  try {
    // Get real statistics from database
    const totalRepositories = await prisma.repository.count();
    const totalCommits = await prisma.commit.count();
    const verifiedCommits = await prisma.commit.count({
      where: { isValid: true }
    });
    
    const trustScore = totalCommits > 0 ? (verifiedCommits / totalCommits) * 100 : 0;
    
    // Get recent scans
    const recentScans = await prisma.scanHistory.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        repository: true
      }
    });
    
    const formattedScans = recentScans.map(scan => ({
      id: scan.id,
      repository: scan.repository.name,
      status: scan.status.toLowerCase(),
      trustScore: scan.validCommits > 0 ? (scan.validCommits / scan.totalCommits) * 100 : 0,
      createdAt: scan.createdAt.toISOString()
    }));
    
    res.json({
      totalRepositories,
      totalCommits,
      verifiedCommits,
      trustScore: Math.round(trustScore * 10) / 10, // Round to 1 decimal
      recentScans: formattedScans
    });
    
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard statistics' });
  }
};

export const getRepositories = async (req: Request, res: Response) => {
  try {
    const repositories = await prisma.repository.findMany({
      include: {
        commits: {
          select: {
            isValid: true
          }
        },
        scans: {
          take: 1,
          orderBy: { createdAt: 'desc' }
        }
      }
    });
    
    const formattedRepos = repositories.map(repo => {
      const totalCommits = repo.commits.length;
      const verifiedCommits = repo.commits.filter(c => c.isValid).length;
      const trustScore = totalCommits > 0 ? (verifiedCommits / totalCommits) * 100 : 0;
      
      return {
        id: repo.id,
        name: repo.name,
        url: repo.url,
        trustScore: Math.round(trustScore * 10) / 10,
        totalCommits,
        verifiedCommits,
        lastScan: repo.scans[0]?.createdAt?.toISOString() || null
      };
    });
    
    res.json({ repositories: formattedRepos });
    
  } catch (error) {
    console.error('Repositories error:', error);
    res.status(500).json({ error: 'Failed to fetch repositories' });
  }
};