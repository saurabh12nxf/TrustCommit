#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import { scanCommand } from './commands/scan.command';
import { verifyCommand } from './commands/verify.command';
import { reportCommand } from './commands/report.command';

const program = new Command();

program
  .name('trustcommit')
  .description('CLI tool for GPG signature verification in Git repositories')
  .version('1.0.0');

// ASCII Art Banner
console.log(chalk.cyan(`
╔════════════════════════════════════════╗
║           🔐 TrustCommit CLI           ║
║     GPG Signature Verification Tool    ║
╚════════════════════════════════════════╝
`));

// Register commands
program.addCommand(scanCommand);
program.addCommand(verifyCommand);
program.addCommand(reportCommand);

// Global error handler
program.exitOverride();

try {
  program.parse();
} catch (error: any) {
  if (error.code === 'commander.help') {
    process.exit(0);
  }
  console.error(chalk.red('❌ Error:'), error.message);
  process.exit(1);
}