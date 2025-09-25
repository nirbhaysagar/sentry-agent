#!/usr/bin/env node

import { Command } from 'commander';
import { NpmScanner } from './scanners/npm.js';
import type { Issue } from './types/issues';
import { SemgrepScanner } from './scanners/semgrep.js';
import chalk from 'chalk';

const program = new Command();

program
  .name('sentry-agent')
  .description('An open-source security agent to catch mistakes before you ship.')
  .version('0.1.0');

program
  .command('scan')
  .description('Scan a directory for security issues')
  .argument('<directory>', 'The directory to scan')
  .action((directory: string) => {
    console.log(`Scanning directory: ${directory}...\n`);

    // 1. We create a new instance of your NpmScanner class.
    const npmScanner = new NpmScanner();

    // 2. We run the scan and get the clean, normalized issues.
    const issues = npmScanner.scan(directory);
    
    // 3. We pass the results to our new display function.
    displayIssues(issues);
  });

/**
 * Formats and prints the list of issues to the console with colors.
 * @param issues The list of issues to display.
 */
function displayIssues(issues: Issue[]) {
  if (issues.length === 0) {
    console.log(chalk.green('✅ No dependency vulnerabilities found. Great job!'));
    return;
  }

  console.log(chalk.red.bold(`🚨 Found ${issues.length} issue(s):`));
  
  // Sort issues by severity to show the most critical ones first.
  issues.sort((a, b) => {
    const severityOrder = { 'CRITICAL': 0, 'HIGH': 1, 'MEDIUM': 2, 'LOW': 3, 'INFO': 4 };
    return severityOrder[a.severity] - severityOrder[b.severity];
  });

  issues.forEach(issue => {
    let severityColor = chalk.white;
    switch (issue.severity) {
        case 'CRITICAL':
        case 'HIGH': severityColor = chalk.red; break;
        case 'MEDIUM': severityColor = chalk.yellow; break;
        case 'LOW': severityColor = chalk.blue; break;
    }

    console.log(
`
${severityColor.bold(`[${issue.severity}]`)} ${chalk.bold(issue.message)}
  Scanner: ${issue.scanner}
  Location: ${issue.location.path}`
    );
  });
}

program.parse(process.argv);