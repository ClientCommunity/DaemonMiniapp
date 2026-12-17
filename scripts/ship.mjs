import { execSync } from 'child_process';

const message = process.argv.slice(2).join(' ') || 'chore: automated update';

console.log(`🚀 Shipping frontend update: "${message}"...`);

try {
  // 1. Stage and commit
  console.log('📝 Staging and committing changes...');
  execSync('git add -A', { stdio: 'inherit' });
  
  // Check if there are changes to commit
  try {
    execSync(`git commit -m "${message.replace(/"/g, '\\"')}"`, { stdio: 'inherit' });
  } catch {
    console.log('ℹ️ No uncommitted changes detected. Proceeding to push and deploy...');
  }

  // 2. Push to main (GitHub Actions deploys automatically)
  console.log('⬆️ Pushing to origin main...');
  execSync('git push origin main', { stdio: 'inherit' });

  console.log('\n🎉 ALL DEPLOYS COMPLETED!');
  console.log('  • GitHub Repo (main): Up to date (GitHub Actions CI/CD triggered)');
} catch (err) {
  console.error('❌ Shipping failed:', err.message);
  process.exit(1);
}
