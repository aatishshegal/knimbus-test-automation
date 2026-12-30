import { Reporter, TestCase, TestResult, FullConfig, Suite } from '@playwright/test/reporter';

export default class CleanConsoleReporter implements Reporter {
  onBegin(config: FullConfig, suite: Suite) {
    const allTests = suite.allTests();
    const setupTests = allTests.filter(t => t.location.file.endsWith('.setup.ts'));
    const actualTests = allTests.filter(t => !t.location.file.endsWith('.setup.ts'));
    const setupSuffix = setupTests.length > 0 ? ` (+ ${setupTests.length} setup)` : '';
    console.log(`\n🚀 Starting Execution: Running ${actualTests.length} test(s)${setupSuffix}...\n`);
  }

  onTestEnd(test: TestCase, result: TestResult) {
    if (test.location.file.endsWith('.setup.ts')) {
      if (result.status !== 'passed' && result.status !== 'skipped') {
        console.log(`❌ [SETUP ${result.status.toUpperCase()}] ${test.title} (${result.duration}ms)`);
        if (result.error?.message) {
          console.log(`   ${result.error.message.split('\n')[0]}`);
        }
      }
      return;
    }
    
    const icon = result.status === 'passed' ? '✅' : result.status === 'failed' ? '❌' : '⚠️';
    console.log(`${icon} [${result.status.toUpperCase()}] ${test.title} (${result.duration}ms)`);
  }

  onEnd() {
    console.log(`\n🎉 Test Execution Completed.\n`);
  }
}
