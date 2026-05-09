import simpleGit, { SimpleGit } from 'simple-git';
import fs from 'fs';
import path from 'path';

export interface CommitInfo {
  hash: string;
  author_name: string;
  author_email: string;
  date: string;
  message: string;
  signature_status?: string;
  signing_key?: string;
}

export interface ScanResults {
  repository: {
    path: string;
    name: string;
  };
  summary: {
    totalCommits: number;
    signedCommits: number;
    validCommits: number;
    trustPercentage: number;
  };
  commits: CommitInfo[];
  contributors: {
    [email: string]: {
      name: string;
      totalCommits: number;
      validCommits: number;
      trustScore: number;
    };
  };
}

export class GitService {
  /**
   * Initialize a simple-git instance for a given repository path
   */
  static getGit(repoPath: string): SimpleGit {
    if (!fs.existsSync(repoPath)) {
      throw new Error(`Repository path does not exist: ${repoPath}`);
    }
    return simpleGit(repoPath);
  }

  /**
   * Check if a path is a valid git repository
   */
  static async isGitRepository(repoPath: string): Promise<boolean> {
    try {
      const git = this.getGit(repoPath);
      await git.status();
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get the git log with signature details
   */
  static async getCommitLog(repoPath: string): Promise<CommitInfo[]> {
    const git = this.getGit(repoPath);
    
    const log = await git.log({
      format: {
        hash: '%H',
        author_name: '%an',
        author_email: '%ae',
        date: '%aI',
        signature_status: '%G?',
        signing_key: '%GK',
        message: '%s'
      }
    });
    
    return log.all;
  }

  /**
   * Get details for a specific commit
   */
  static async getCommitDetails(repoPath: string, commitHash: string): Promise<CommitInfo | null> {
    const git = this.getGit(repoPath);
    
    try {
      const log = await git.log({
        from: commitHash,
        to: commitHash,
        format: {
          hash: '%H',
          author_name: '%an',
          author_email: '%ae',
          date: '%aI',
          signature_status: '%G?',
          signing_key: '%GK',
          message: '%s'
        }
      });
      
      return log.all[0] || null;
    } catch (error) {
      return null;
    }
  }

  /**
   * Analyze commits and generate scan results
   */
  static async analyzeCommits(commits: CommitInfo[]): Promise<ScanResults> {
    const contributors: { [email: string]: any } = {};
    let signedCommits = 0;
    let validCommits = 0;

    // Process each commit
    commits.forEach(commit => {
      const isSigned = commit.signature_status && commit.signature_status !== 'N';
      const isValid = commit.signature_status === 'G';
      
      if (isSigned) signedCommits++;
      if (isValid) validCommits++;

      // Track contributor stats
      if (!contributors[commit.author_email]) {
        contributors[commit.author_email] = {
          name: commit.author_name,
          totalCommits: 0,
          validCommits: 0,
          trustScore: 0
        };
      }
      
      contributors[commit.author_email].totalCommits++;
      if (isValid) {
        contributors[commit.author_email].validCommits++;
      }
    });

    // Calculate trust scores
    Object.keys(contributors).forEach(email => {
      const contrib = contributors[email];
      contrib.trustScore = contrib.totalCommits > 0 
        ? (contrib.validCommits / contrib.totalCommits) * 100 
        : 0;
    });

    return {
      repository: {
        path: process.cwd(),
        name: path.basename(process.cwd())
      },
      summary: {
        totalCommits: commits.length,
        signedCommits,
        validCommits,
        trustPercentage: commits.length > 0 ? (validCommits / commits.length) * 100 : 0
      },
      commits,
      contributors
    };
  }
}