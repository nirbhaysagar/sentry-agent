import { execSync } from 'child_process';
import type { Issue, Severity } from '../types/issues';
import commandExists from 'command-exists';

export class SemgrepScanner {
  /**
   * Checks if the 'semgrep' command is available on the system.
   */
  isInstalled(): boolean {
    // We use the command-exists library to check if semgrep is in the user's PATH.
    return commandExists.sync('semgrep');
  }

  /**
   * Runs a scan on the given directory and returns a list of normalized issues.
   * @param directory The directory to scan.
   */
  scan(directory: string): Issue[] {
    if (!this.isInstalled()) {
      // If Semgrep isn't installed, we print a warning and return no issues.
      // This is "graceful degradation" - our tool doesn't crash, it just skips this scanner.
      console.warn(
        "Warning: 'semgrep' is not installed or not in your PATH. Skipping code scan."
      );
      return [];
    }

    try {
      // --config=auto lets Semgrep use its curated set of default rules, which is perfect for us.
      const command = `semgrep scan --config=auto --json ${directory}`;
      // We pass { stdio: 'pipe' } to prevent Semgrep's progress bar from cluttering our output.
      const output = execSync(command, { stdio: 'pipe' }).toString();
      return this.normalize(JSON.parse(output));
    } catch (error) {
      // Same as npm audit, Semgrep exits with a non-zero code if issues are found.
      const errorOutput = (error as any).stdout?.toString();
      if (errorOutput) {
        return this.normalize(JSON.parse(errorOutput));
      }
      console.error('An unexpected error occurred while running Semgrep:', error);
      return [];
    }
  }

  /**
   * Normalizes the raw Semgrep JSON into our standard Issue format.
   * @param rawOutput The raw JSON object from Semgrep.
   */
  private normalize(rawOutput: any): Issue[] {
    const issues: Issue[] = [];
    
    for (const result of rawOutput.results) {
      // Map Semgrep's severity to our standard format.
      let severity: Severity;
      switch (result.extra.severity) {
        case 'ERROR':
          severity = 'HIGH';
          break;
        case 'WARNING':
          severity = 'MEDIUM';
          break;
        default:
          severity = 'INFO';
          break;
      }

      const issue: Issue = {
        severity,
        message: result.extra.message.trim(),
        location: {
          path: result.path,
          line: result.start.line,
        },
        scanner: 'Semgrep',
      };
      issues.push(issue);
    }
    return issues;
  }
}



