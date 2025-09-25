    // levels of the issue, the code can have
    export type Severity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO';

    // This is the blueprint for our standard, "normalized" issue format.
    // Every scanner must return a list of objects that look like this.
    export interface Issue {
      severity: Severity;
      message: string;
      location: {
        path: string;
        line: number;
      };
      scanner: string; // e.g., 'Semgrep', 'Trivy'
    }
    
