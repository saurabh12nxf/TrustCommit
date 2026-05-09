import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import fs from 'fs';
import path from 'path';
import { ApiService } from '../services/api.service';
import { ReportService } from '../services/report.service';

export const reportCommand = new Command('report')
  .description('Generate trust reports from backend data')
  .option('--repo-id <id>', 'Repository ID for report generation')
  .option('--list-repos', 'List all repositories in the database')
  .option('-o, --output <file>', 'Output report to file')
  .option('--format <type>', 'Output format (json|table)', 'table')
  .option('--api-url <url>', 'Backend API URL', 'http://localhost:5000')
  .action(async (options) => {
    const spinner = ora('Fetching report data...').start();
    
    try {
      if (options.listRepos) {
        // List all repositories (this would need a new API endpoint)
        spinner.text = 'Fetching repository list...';
        // For now, show a message about this feature
        spinner.info(chalk.blue('Repository listing feature requires additional API endpoint'));
        console.log(chalk.yellow('💡 Use the web dashboard to view all repositories'));
        return;
      }
      
      if (!options.repoId) {
        spinner.fail(chalk.red('Repository ID is required for report generation'));
        console.log(chalk.blue('💡 Use --list-repos to see available repositories'));
        return;
      }
      
      // Fetch trust report
      const trustReport = await ApiService.getTrustReport(options.repoId, options.apiUrl);
      const contributors = await ApiService.getContributors(options.repoId, options.apiUrl);
      
      spinner.succeed(chalk.green('Report generated successfully!'));
      
      const reportData = {
        ...trustReport,
        contributors: contributors.contributors
      };
      
      // Display report
      if (options.format === 'json') {
        console.log(JSON.stringify(reportData, null, 2));
      } else {
        ReportService.displayTrustReport(reportData);
      }
      
      // Save to file if requested
      if (options.output) {
        const outputPath = path.resolve(options.output);
        const content = options.format === 'json' 
          ? JSON.stringify(reportData, null, 2)
          : ReportService.generateTextReport(reportData);
        
        fs.writeFileSync(outputPath, content);
        console.log(chalk.blue(`📄 Report saved to: ${outputPath}`));
      }
      
    } catch (error: any) {
      spinner.fail(chalk.red('Report generation failed'));
      console.error(chalk.red('Error:'), error.message);
      
      if (error.response?.status === 404) {
        console.log(chalk.yellow('💡 Repository not found. Make sure to scan it first.'));
      }
      
      process.exit(1);
    }
  });