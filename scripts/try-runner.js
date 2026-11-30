import { runProcess } from '../src/sandbox/processRunner.js';

console.log(await runProcess('node', ['-e', 'console.log("hello")']));

console.log(
    await runProcess('node', ['-e', 'console.error("oops"); process.exit(3)'])
);

console.log(
    await runProcess('node', ['-e', 'setTimeout(() => {}, 10000)'], { timeoutMs: 1000 })
);

console.log(
    await runProcess('docker', [
        'run', '--rm', 'node:lts-slim', 'node', '-e', 'console.log(1 + 1)',
    ])
);

await runProcess('not-a-real-program', []).catch((e) =>
    console.log('could not start:', e.code)
);