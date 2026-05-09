import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import fs from 'fs';
import path from 'path';
import { GitService } from '../services/git.service';
import { ReportService } from '../services/report.service';
import { ApiService } from '../services/api.service';

export const scanCommand = new Command('scan')
  .description('Scan a Git repository for GPG signature verification')
  .argument('<repository-path>', 'Path to the Git repository')
  .option('-o, --output <file>', 'Output results to JSON file')
  .option('-v, --verbose', 'Show detailed output')
  .option('--api-url <url>', 'Backend API URL', 'http://localhost:5000')
  .option('--github <url>', 'Scan GitHub repository by URL')
  .action(async (repoPath: string, options) => {
    const spinner = ora('Initializing scan...').start();
    
    try {
      let scanResults;
      
      if (options.github) {
        // GitHub repository scan
        spinner.text = 'Scanning GitHub repository...';
        scanResults = await ApiService.scanGithubRepository(options.github, options.apiUrl);
      } else {
        // Local repository scan
        const fullPath = path.resolve(repoPath);
        
        if (!fs.existsSync(fullPath)) {
          spinner.fail(chalk.red('Repository path does not exist'));
          return;
        }
        
        if (!await GitService.isGitRepository(fullPath)) {
          spinner.fail(chalk.red('Path is not a valid Git repository'));
          return;
        }
        
        spinner.text = 'Analyzing commit history...';
        const commits = await GitService.getCommitLog(fullPath);
        
        spinner.text = 'Verifying signatures...';
        scanResults = await GitService.analyzeCommits(commits);
        
        // Send to backend API if available
        try {
          await ApiService.scanRepository(fullPath, path.basename(fullPath), options.apiUrl);
        } catch (apiError) {
          if (options.verbose) {
            console.log(chalk.yellow('⚠️  Backend API not available, showing local results only'));
          }
        }
      }
      
      spinner.succeed(chalk.green('Scan completed successfully!'));
      
      // Display results
      ReportService.displayScanResults(scanResults, options.verbose);
      
      // Save to file if requested
      if (options.output) {
        const outputPath = path.resolve(options.output);
        fs.writeFileSync(outputPath, JSON.stringify(scanResults, null, 2));
        console.log(chalk.blue(`📄 Results saved to: ${outputPath}`));
      }
      
    } catch (error: any) {
      spinner.fail(chalk.red('Scan failed'));
      console.error(chalk.red('Error:'), error.message);
      
      if (options.verbose) {
        console.error(chalk.gray(error.stack));
      }
      
      process.exit(1);
    }
  });