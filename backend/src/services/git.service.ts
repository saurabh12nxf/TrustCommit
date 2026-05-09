import simpleGit, { SimpleGit } from 'simple-git';
import fs from 'fs';
import path from 'path';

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
   * Get the git log with signature details.
   * %H: commit hash
   * %an: author name
   * %ae: author email
   * %aI: author date (ISO)
   * %s: subject
   * %G?: signature status (G=Good, B=Bad, U=Untrusted, N=No signature)
   * %GK: signing key
   */
  static async getCommitLog(repoPath: string) {
    const git = this.getGit(repoPath);
    
    // We use a custom format to extract signature details directly from git
    const format = '%H|%an|%ae|%aI|%G?|%GK|%s';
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
    
    // Debug: Log the first few commits to see what we're getting
    console.log('=== COMMIT LOG DEBUG ===');
    console.log(`Total commits found: ${log.all.length}`);
    log.all.slice(0, 3).forEach((commit, index) => {
      console.log(`Commit ${index + 1}:`);
      console.log(`  Hash: ${commit.hash}`);
      console.log(`  Author: ${commit.author_name} <${commit.author_email}>`);
      console.log(`  Signature Status: "${commit.signature_status}" (length: ${commit.signature_status?.length || 0})`);
      console.log(`  Signing Key: "${commit.signing_key}"`);
      console.log(`  Message: ${commit.message}`);
      console.log('---');
    });
    console.log('=== END DEBUG ===');
    
    return log.all;
  }

  /**
   * Get details for a specific commit
   */
  static async getCommitDetails(repoPath: string, commitHash: string) {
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
      console.error('Error getting commit details:', error);
      return null;
    }
  }

  /**
   * Clone a repository from GitHub
   */
  static async cloneRepository(githubUrl: string, targetPath: string) {
    try {
      const git = simpleGit();
      
      // Ensure parent directory exists
      const parentDir = path.dirname(targetPath);
      if (!fs.existsSync(parentDir)) {
        fs.mkdirSync(parentDir, { recursive: true });
      }
      
      console.log(`Cloning ${githubUrl} to ${targetPath}`);
      
      // Clone with depth 1 for faster cloning (only latest commits)
      await git.clone(githubUrl, targetPath, ['--depth', '50']);
      
      console.log(`Successfully cloned repository`);
      return targetPath;
    } catch (error) {
      console.error('Clone error:', error);
      throw new Error(`Failed to clone repository: ${error.message}`);
    }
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
      console.log(`Not a git repository: ${repoPath}`, error.message);
      return false;
    }
  }
}
