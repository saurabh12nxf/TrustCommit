import { Request, Response } from 'express';
import { prisma } from '../index';

export const getScanHistory = async (req: Request, res: Response) => {
  try {
    const scans = await prisma.scanHistory.findMany({
      include: {
        repository: true
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 50 // Limit to recent 50 scans
    });

    const formattedScans = scans.map(scan => ({
      id: scan.id,
      repository: {
        id: scan.repository.id,
        name: scan.repository.name,
        url: scan.repository.url
      },
      status: scan.status.toLowerCase(),
      totalCommits: scan.totalCommits,
      validCommits: scan.validCommits,
      trustScore: scan.totalCommits > 0 ? (scan.validCommits / scan.totalCommits) * 100 : 0,
      duration: scan.durationMs,
      createdAt: scan.createdAt.toISOString()
    }));

    res.json({ scans: formattedScans });
  } catch (error) {
    console.error('Scan history error:', error);
    res.status(500).json({ error: 'Failed to fetch scan history' });
  }
};