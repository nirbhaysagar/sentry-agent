import { execSync } from 'child_process';
    import type { Issue, Severity } from '../types/issues';
    import * as path from 'path';

    export class NpmScanner {
      /**
       * Runs 'npm audit' on a directory containing a package.json file.
       * @param directory The root directory of the project to scan.
       */
      scan(directory: string): Issue[] {
        try {
          // 'npm audit' needs to be run from within the project directory.
          // --json tells it to give us machine-readable output.
          const command = `npm audit --json`;
          // We use the 'cwd' (current working directory) option to run the command in the target folder.
          const output = execSync(command, { cwd: directory, stdio: 'pipe' }).toString();
          return this.normalize(JSON.parse(output));
        } catch (error) {
          // npm audit exits with a non-zero code if vulnerabilities are found.
          // The JSON output is still on stdout, so we can parse it from the error.
          const errorOutput = (error as any).stdout?.toString();
          if (errorOutput) {
            return this.normalize(JSON.parse(errorOutput));
          }
          // A real error occurred (e.g., no package.json). We can safely ignore it.
          return [];
        }
      }

      /**
       * Normalizes the raw npm audit JSON into our standard Issue format.
       * @param rawOutput The raw JSON object from npm.
       */
      private normalize(rawOutput: any): Issue[] {
        const issues: Issue[] = [];
        const vulnerabilities = rawOutput.vulnerabilities || {};

        for (const key of Object.keys(vulnerabilities)) {
          const vuln = vulnerabilities[key];
          
          // Map npm's severity to our standard format.
          let severity: Severity;
          switch (vuln.severity) {
            case 'critical': severity = 'CRITICAL'; break;
            case 'high': severity = 'HIGH'; break;
            case 'moderate': severity = 'MEDIUM'; break;
            case 'low': severity = 'LOW'; break;
            default: severity = 'INFO'; break;
          }
          
          const issue: Issue = {
            severity,
            // The 'via' array tells us which dependencies are causing the issue.
            message: `Vulnerability in '${vuln.name}'. Affected via: ${vuln.via.map((v: any) => typeof v === 'string' ? v : v.name).join(', ')}`,
            location: {
              // The location is always the package.json file.
              path: 'package.json',
              line: 1, // We can just point to the top of the file.
            },
            scanner: 'NPM Audit',
          };
          issues.push(issue);
        }
        return issues;
      }
    }
    
