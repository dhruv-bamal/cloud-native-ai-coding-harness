import { spawn } from "node:child_process";

const MAX_OUTPUT_CHARS = 100_000;

export function runProcess(command, args, { timeoutMs = 30_000, input } = {}) {
    return new Promise((resolve, reject) => {
        const child = spawn(command, args);

        let stdout = '';
        let stderr = '';
        let truncated = false;
        let timedOut = false;

        const append = (current, chunk) => {
            const next = current + chunk.toString();
            if(next.length > MAX_OUTPUT_CHARS) {
                truncated = true;
                return next.slice(0, MAX_OUTPUT_CHARS);
            }
            return next;
        };

        child.stdout.on('data', (chunk) => {
            stdout = append(stdout, chunk);
        });
        child.stderr.on('data', (chunk) => {
            stderr = append(stderr, chunk);
        });

        const timer = setTimeout(() => {
            timedOut = true;
            child.kill('SIGKILL');
        }, timeoutMs);

        child.on('error', (err) => {
            clearTimeout(timer);
            reject(err);
        });

        child.on('close', (exitCode) => {
            clearTimeout(timer);
            resolve({ exitCode, stdout, stderr, truncated, timedOut });
        });

        child.stdin.end(input);
    });
}