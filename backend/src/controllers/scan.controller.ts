import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../index';
import { GitService } from '../services/git.service';
import { VerificationService } from '../services/verification.service';
import fs from 'fs';
import path from 'path';

// Input validation schema
const scanSchema = z.object({
  repoPath: z.string().min(1, "Repository path is required"),
  repoName: z.string().min(1, "Repository name is required"),
});

export const scanRepository = async (req: Request, res: Response) => {
  try {
    // 1. Validate Input
    const { repoPath, repoName } = scanSchema.parse(req.body);

    // Normalize path for Windows
    const normalizedPath = path.resolve(repoPath);
    
    if (!fs.existsSync(normalizedPath)) {
      return res.status(400).json({ error: `Repository path does not exist: ${normalizedPath}` });
    }

    // Check if it's a git repository
    if (!await GitService.isGitRepository(normalizedPath)) {
      return res.status(400).json({ error: "Path is not a valid Git repository" });
    }

    console.log(`Starting scan of repository: ${normalizedPath}`);

    // 2. Fetch Git Log
    const commits = await GitService.getCommitLog(normalizedPath);
    console.log(`Found ${commits.length} commits`);

    if (commits.length === 0) {
      return res.status(400).json({ error: "No commits found in repository" });
    }

    // 3. Upsert Repository record in Database
    const repoUrl = `local://${normalizedPath}`;
    const repository = await prisma.repository.upsert({
      where: { url: repoUrl },
      update: { name: repoName },
      create: { name: repoName, url: repoUrl },
    });

    let validCommitsCount = 0;

    // 4. Process Commits and Contributors
    for (const c of commits) {
      // Upsert contributor
      const contributor = await prisma.contributor.upsert({
        where: { email: c.author_email },
        update: { name: c.author_name },
        create: { name: c.author_name, email: c.author_email },
      });

      // Check signature status from git
      // G = Good signature (valid and trusted)
      // B = Bad signature (invalid)
      // U = Untrusted signature (valid but key not trusted)
      // X = Expired signature
      // Y = Signature from expired key
      // R = Signature from revoked key
      // E = Error in signature verification (but still signed)
      // N = No signature
      
      const isSigned = !!c.signature_status && c.signature_status !== 'N';
      const isValid = ['G', 'U', 'E'].includes(c.signature_status || ''); // Accept Good, Untrusted, and Error as valid
      
      // Debug signature detection
      console.log(`Processing commit ${c.hash.substring(0, 8)}:`);
      console.log(`  Signature Status: "${c.signature_status}"`);
      console.log(`  Is Signed: ${isSigned}`);
      console.log(`  Is Valid: ${isValid}`);
      console.log(`  Signing Key: "${c.signing_key}"`);
      
      if (isValid) {
        validCommitsCount++;
        console.log(`  ✅ VALID SIGNATURE FOUND!`);
      } else if (isSigned) {
        console.log(`  ⚠️  SIGNED BUT NOT VALID (Status: ${c.signature_status})`);
      }

      // Upsert commit
      await prisma.commit.upsert({
        where: { hash: c.hash },
        update: {
          isSigned,
          isValid,
          keyId: c.signing_key || null,
        },
        create: {
          hash: c.hash,
          message: c.message,
          date: new Date(c.date),
          repositoryId: repository.id,
          contributorId: contributor.id,
          isSigned,
          isValid,
          keyId: c.signing_key || null,
        }
      });
    }

    // 5. Update Contributor Trust Scores
    const contributors = await prisma.contributor.findMany({
      include: { 
        commits: { 
          where: { repositoryId: repository.id } 
        } 
      }
    });

    console.log(`Updating trust scores for ${contributors.length} contributors...`);

    for (const contrib of contributors) {
      const total = contrib.commits.length;
      const valid = contrib.commits.filter(c => c.isValid).length;
      const trustScore = VerificationService.calculateTrustScore(total, valid);
      
      console.log(`${contrib.name}: ${valid}/${total} valid commits = ${trustScore.toFixed(1)}% trust`);
      
      await prisma.contributor.update({
        where: { id: contrib.id },
        data: { trustScore }
      });
    }

    // 6. Create Scan History Record
    await prisma.scanHistory.create({
      data: {
        status: "COMPLETED",
        totalCommits: commits.length,
        validCommits: validCommitsCount,
        repositoryId: repository.id,
      }
    });

    console.log(`Scan completed: ${commits.length} total, ${validCommitsCount} valid`);

    res.status(200).json({
      message: "Scan completed successfully",
      repository: repository.name,
      stats: { 
        total: commits.length, 
        valid: validCommitsCount,
        trustScore: commits.length > 0 ? Math.round((validCommitsCount / commits.length) * 100 * 10) / 10 : 0
      }
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    console.error("Scan error:", error);
    res.status(500).json({ error: `Scan failed: ${error.message}` });
  }
};

// Single commit verification schema
const verifyCommitSchema = z.object({
  repoPath: z.string().min(1, "Repository path is required"),
  commitHash: z.string().min(1, "Commit hash is required"),
});

export const verifyCommit = async (req: Request, res: Response) => {
  try {
    const { repoPath, commitHash } = verifyCommitSchema.parse(req.body);

    if (!fs.existsSync(repoPath)) {
      return res.status(400).json({ error: "Invalid repository path" });
    }

    // Get specific commit details
    const commit = await GitService.getCommitDetails(repoPath, commitHash);
    
    if (!commit) {
      return res.status(404).json({ error: "Commit not found" });
    }

    // Verify signature if present
    let verificationResult = null;
    if (commit.signature_status && commit.signature_status !== 'N') {
      verificationResult = {
        isSigned: true,
        isValid: commit.signature_status === 'G',
        status: commit.signature_status,
        keyId: commit.signing_key || null
      };
    } else {
      verificationResult = {
        isSigned: false,
        isValid: false,
        status: 'No signature found',
        keyId: null
      };
    }

    res.status(200).json({
      commit: {
        hash: commit.hash,
        message: commit.message,
        author: commit.author_name,
        email: commit.author_email,
        date: commit.date
      },
      verification: verificationResult
    });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    console.error("Verify commit error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// GitHub repository scanning
const githubScanSchema = z.object({
  githubUrl: z.string().url("Must be a valid GitHub URL"),
  repoName: z.string().min(1, "Repository name is required"),
});

export const scanGithubRepository = async (req: Request, res: Response) => {
  try {
    const { githubUrl, repoName } = githubScanSchema.parse(req.body);

    console.log(`Starting GitHub scan: ${githubUrl}`);

    // Create a temporary directory for cloning
    const tempDir = path.join(process.cwd(), 'temp', `repo-${Date.now()}`);
    
    try {
      // Ensure temp directory exists
      if (!fs.existsSync(path.dirname(tempDir))) {
        fs.mkdirSync(path.dirname(tempDir), { recursive: true });
      }

      console.log(`Cloning to: ${tempDir}`);
      
      // Clone repository to temporary directory
      await GitService.cloneRepository(githubUrl, tempDir);
      
      console.log(`Clone completed, starting scan...`);
      
      // Use existing scan logic with the temporary directory
      const commits = await GitService.getCommitLog(tempDir);
      console.log(`Found ${commits.length} commits`);

      if (commits.length === 0) {
        return res.status(400).json({ error: "No commits found in repository" });
      }

      // Process the repository (same as local scan)
      const repository = await prisma.repository.upsert({
        where: { url: githubUrl },
        update: { name: repoName },
        create: { name: repoName, url: githubUrl },
      });

      let validCommitsCount = 0;

      // Process commits
      for (const c of commits) {
        const contributor = await prisma.contributor.upsert({
          where: { email: c.author_email },
          update: { name: c.author_name },
          create: { name: c.author_name, email: c.author_email },
        });

        // Check signature status - same logic as local scan
        const isSigned = !!c.signature_status && c.signature_status !== 'N';
        const isValid = ['G', 'U', 'E'].includes(c.signature_status || ''); // Accept Good, Untrusted, and Error as valid
        
        // Debug signature detection
        console.log(`Processing commit ${c.hash.substring(0, 8)}:`);
        console.log(`  Signature Status: "${c.signature_status}"`);
        console.log(`  Is Signed: ${isSigned}`);
        console.log(`  Is Valid: ${isValid}`);
        console.log(`  Signing Key: "${c.signing_key}"`);
        
        if (isValid) {
          validCommitsCount++;
          console.log(`  ✅ VALID SIGNATURE FOUND!`);
        } else if (isSigned) {
          console.log(`  ⚠️  SIGNED BUT NOT VALID (Status: ${c.signature_status})`);
        }

        await prisma.commit.upsert({
          where: { hash: c.hash },
          update: {
            isSigned,
            isValid,
            keyId: c.signing_key || null,
          },
          create: {
            hash: c.hash,
            message: c.message,
            date: new Date(c.date),
            repositoryId: repository.id,
            contributorId: contributor.id,
            isSigned,
            isValid,
            keyId: c.signing_key || null,
          }
        });
      }

      // Update contributor trust scores
      const contributors = await prisma.contributor.findMany({
        include: { commits: { where: { repositoryId: repository.id } } }
      });

      for (const contrib of contributors) {
        const total = contrib.commits.length;
        const valid = contrib.commits.filter(c => c.isValid).length;
        const trustScore = VerificationService.calculateTrustScore(total, valid);
        
        await prisma.contributor.update({
          where: { id: contrib.id },
          data: { trustScore }
        });
      }

      // Create scan history
      await prisma.scanHistory.create({
        data: {
          status: "COMPLETED",
          totalCommits: commits.length,
          validCommits: validCommitsCount,
          repositoryId: repository.id,
        }
      });

      console.log(`GitHub scan completed: ${commits.length} total, ${validCommitsCount} valid`);

      res.status(200).json({
        message: "GitHub repository scanned successfully",
        repository: repository.name,
        stats: { 
          total: commits.length, 
          valid: validCommitsCount,
          trustScore: commits.length > 0 ? Math.round((validCommitsCount / commits.length) * 100 * 10) / 10 : 0
        }
      });
      
    } catch (cloneError) {
      console.error('GitHub clone/scan error:', cloneError);
      throw new Error(`Failed to clone or scan repository: ${cloneError.message}`);
    } finally {
      // Cleanup temp directory
      if (fs.existsSync(tempDir)) {
        try {
          fs.rmSync(tempDir, { recursive: true, force: true });
          console.log(`Cleaned up temp directory: ${tempDir}`);
        } catch (cleanupError) {
          console.warn(`Failed to cleanup temp directory: ${cleanupError.message}`);
        }
      }
    }

  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    console.error("GitHub scan error:", error);
    res.status(500).json({ error: `GitHub scan failed: ${error.message}` });
  }
};