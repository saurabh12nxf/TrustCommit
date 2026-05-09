import chalk from 'chalk';
import { CommitInfo, ScanResults } from './git.service';

export class ReportService {
  /**
   * Display scan results in a formatted table
   */
  static displayScanResults(results: ScanResults, verbose: boolean = false) {
    console.log(chalk.bold.blue('\n📊 SCAN RESULTS'));
    console.log('═'.repeat(50));
    
    // Repository info
    console.log(chalk.bold('Repository:'), results.repository.name);
    console.log(chalk.bold('Path:'), results.repository.path);
    
    // Summary statistics
    console.log(chalk.bold('\n📈 Summary:'));
    console.log(`Total Commits: ${chalk.yellow(results.summary.totalCommits)}`);
    console.log(`Signed Commits: ${chalk.green(results.summary.signedCommits)}`);
    console.log(`Valid Signatures: ${chalk.green(results.summary.validCommits)}`);
    console.log(`Trust Score: ${this.formatTrustScore(results.summary.trustPercentage)}%`);
    
    // Contributors
    console.log(chalk.bold('\n👥 Contributors:'));
    const sortedContributors = Object.entries(results.contributors)
      .sort(([,a], [,b]) => b.trustScore - a.trustScore);
    
    sortedContributors.forEach(([email, contrib]) => {
      const trustColor = contrib.trustScore >= 80 ? 'green' : 
                        contrib.trustScore >= 50 ? 'yellow' : 'red';
      
      console.log(`  ${contrib.name} <${email}>`);
      console.log(`    Commits: ${contrib.totalCommits} | Valid: ${contrib.validCommits} | Trust: ${chalk[trustColor](contrib.trustScore.toFixed(1))}%`);
    });
    
    // Recent commits (if verbose)
    if (verbose && results.commits.length > 0) {
      console.log(chalk.bold('\n📝 Recent Commits:'));
      results.commits.slice(0, 10).forEach(commit => {
        const statusIcon = this.getSignatureIcon(commit.signature_status);
        const shortHash = commit.hash.substring(0, 8);
        const shortMessage = commit.message.length > 50 
          ? commit.message.substring(0, 47) + '...' 
          : commit.message;
        
        console.log(`  ${statusIcon} ${chalk.gray(shortHash)} ${shortMessage}`);
        console.log(`    ${chalk.dim(commit.author_name)} • ${new Date(commit.date).toLocaleDateString()}`);
      });
    }
  }

  /**
   * Display single commit verification results
   */
  static displayCommitVerification(commit: CommitInfo, verbose: boolean = false) {
    console.log(chalk.bold.blue('\n🔍 COMMIT VERIFICATION'));
    console.log('═'.repeat(50));
    
    const statusIcon = this.getSignatureIcon(commit.signature_status);
    const statusText = this.getSignatureStatusText(commit.signature_status);
    
    console.log(chalk.bold('Hash:'), commit.hash);
    console.log(chalk.bold('Author:'), `${commit.author_name} <${commit.author_email}>`);
    console.log(chalk.bold('Date:'), new Date(commit.date).toLocaleString());
    console.log(chalk.bold('Message:'), commit.message);
    console.log(chalk.bold('Signature:'), `${statusIcon} ${statusText}`);
    
    if (commit.signing_key) {
      console.log(chalk.bold('Key ID:'), commit.signing_key);
    }
    
    if (verbose) {
      console.log(chalk.bold('\n🔧 Technical Details:'));
      console.log(`Signature Status Code: ${commit.signature_status || 'N'}`);
      console.log(`Signed: ${commit.signature_status && commit.signature_status !== 'N' ? 'Yes' : 'No'}`);
      console.log(`Valid: ${commit.signature_status === 'G' ? 'Yes' : 'No'}`);
    }
  }

  /**
   * Display trust report from API data
   */
  static displayTrustReport(reportData: any) {
    console.log(chalk.bold.blue('\n📋 TRUST REPORT'));
    console.log('═'.repeat(50));
    
    console.log(chalk.bold('Repository:'), reportData.repository.name);
    console.log(chalk.bold('URL:'), reportData.repository.url);
    
    console.log(chalk.bold('\n📊 Statistics:'));
    console.log(`Total Commits: ${chalk.yellow(reportData.stats.totalCommits)}`);
    console.log(`Signed Commits: ${chalk.green(reportData.stats.signedCommits)}`);
    console.log(`Valid Signatures: ${chalk.green(reportData.stats.validCommits)}`);
    console.log(`Trust Percentage: ${this.formatTrustScore(reportData.stats.trustPercentage)}%`);
    
    if (reportData.contributors && reportData.contributors.length > 0) {
      console.log(chalk.bold('\n🏆 Top Contributors:'));
      reportData.contributors.slice(0, 10).forEach((contrib: any, index: number) => {
        const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '  ';
        const trustColor = contrib.trustScore >= 80 ? 'green' : 
                          contrib.trustScore >= 50 ? 'yellow' : 'red';
        
        console.log(`${medal} ${contrib.name} <${contrib.email}>`);
        console.log(`    Trust Score: ${chalk[trustColor](contrib.trustScore.toFixed(1))}%`);
      });
    }
  }

  /**
   * Generate text report for file output
   */
  static generateTextReport(reportData: any): string {
    let report = 'TRUSTCOMMIT REPORT\n';
    report += '==================\n\n';
    
    report += `Repository: ${reportData.repository.name}\n`;
    report += `URL: ${reportData.repository.url}\n`;
    report += `Generated: ${new Date().toISOString()}\n\n`;
    
    report += 'STATISTICS\n';
    report += '----------\n';
    report += `Total Commits: ${reportData.stats.totalCommits}\n`;
    report += `Signed Commits: ${reportData.stats.signedCommits}\n`;
    report += `Valid Signatures: ${reportData.stats.validCommits}\n`;
    report += `Trust Percentage: ${reportData.stats.trustPercentage.toFixed(2)}%\n\n`;
    
    if (reportData.contributors && reportData.contributors.length > 0) {
      report += 'CONTRIBUTORS\n';
      report += '------------\n';
      reportData.contributors.forEach((contrib: any) => {
        report += `${contrib.name} <${contrib.email}>\n`;
        report += `  Trust Score: ${contrib.trustScore.toFixed(1)}%\n`;
      });
    }
    
    return report;
  }

  /**
   * Get signature status icon
   */
  private static getSignatureIcon(status?: string): string {
    switch (status) {
      case 'G': return chalk.green('✅'); // Good signature
      case 'B': return chalk.red('❌');   // Bad signature
      case 'U': return chalk.yellow('⚠️'); // Untrusted signature
      case 'X': return chalk.red('💀');   // Expired signature
      case 'Y': return chalk.yellow('🔑'); // Expired key
      case 'R': return chalk.red('🚫');   // Revoked key
      case 'E': return chalk.red('❗');   // Error
      default:  return chalk.gray('❓');   // No signature
    }
  }

  /**
   * Get human-readable signature status text
   */
  private static getSignatureStatusText(status?: string): string {
    switch (status) {
      case 'G': return chalk.green('Valid signature');
      case 'B': return chalk.red('Bad signature');
      case 'U': return chalk.yellow('Untrusted signature');
      case 'X': return chalk.red('Expired signature');
      case 'Y': return chalk.yellow('Signature from expired key');
      case 'R': return chalk.red('Signature from revoked key');
      case 'E': return chalk.red('Signature verification error');
      default:  return chalk.gray('No signature');
    }
  }

  /**
   * Format trust score with appropriate color
   */
  private static formatTrustScore(score: number): string {
    if (score >= 80) return chalk.green(score.toFixed(1));
    if (score >= 50) return chalk.yellow(score.toFixed(1));
    return chalk.red(score.toFixed(1));
  }
}