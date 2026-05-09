import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import fs from 'fs';
import path from 'path';
import { GitService } from '../services/git.service';
import { ReportService } from '../services/report.service';
import { ApiService } from '../services/api.service';

export const verifyCommand = new Command('verify')
  .description('Verify a specific commit signature')
  .argument('<repository-path>', 'Path to the Git repository')
  .argument('<commit-hash>', 'Commit hash to verify')
  .option('-v, --verbose', 'Show detailed output')
  .option('--api-url <url>', 'Backend API URL', 'http://localhost:5000')
  .action(async (repoPath: string, commitHash: string, options) => {
    const spinner = ora('Verifying commit signature...').start();
    
    try {
      const fullPath = path.resolve(repoPath);
      
      if (!fs.existsSync(fullPath)) {
        spinner.fail(chalk.red('Repository path does not exist'));
        return;
      }
      
      if (!await GitService.isGitRepository(fullPath)) {
        spinner.fail(chalk.red('Path is not a valid Git repository'));
        return;
      }
      
      // Validate commit hash format
      if (!/^[a-f0-9]{7,40}$/i.test(commitHash)) {
        spinner.fail(chalk.red('Invalid commit hash format'));
        return;
      }
      
      // Get commit details
      const commit = await GitService.getCommitDetails(fullPath, commitHash);
      
      if (!commit) {
        spinner.fail(chalk.red('Commit not found'));
        return;
      }
      
      spinner.succeed(chalk.green('Verification completed!'));
      
      // Display results
      ReportService.displayCommitVerification(commit, options.verbose);
      
      // Try to send to backend API
      try {
        const apiResult = await ApiService.verifyCommit(fullPath, commitHash, options.apiUrl);
        if (options.verbose) {
          console.log(chalk.blue('\n📡 Backend API Response:'));
          console.log(JSON.stringify(apiResult, null, 2));
        }
      } catch (apiError) {
        if (options.verbose) {
          console.log(chalk.yellow('⚠️  Backend API not available'));
        }
      }
      
    } catch (error: any) {
      spinner.fail(chalk.red('Verification failed'));
      console.error(chalk.red('Error:'), error.message);
      
      if (options.verbose) {
        console.error(chalk.gray(error.stack));
      }
      
      process.exit(1);
    }
  });