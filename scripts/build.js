const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const WWW = path.resolve(ROOT, 'www');

function copyRecursive(src, dest) {
  if (!fs.existsSync(src)) return;
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true });
    const entries = fs.readdirSync(src);
    for (const entry of entries) {
      if (entry === 'node_modules' || entry === '.git' || entry === 'android' || entry === 'ios' || entry === 'www') continue;
      copyRecursive(path.join(src, entry), path.join(dest, entry));
    }
  } else {
    fs.copyFileSync(src, dest);
  }
}

console.log('🚀 Preparing www/ distribution directory for mobile packaging...');
if (fs.existsSync(WWW)) {
  fs.rmSync(WWW, { recursive: true, force: true });
}
fs.mkdirSync(WWW, { recursive: true });

const filesToCopy = ['index.html', 'manifest.json', 'sw.js'];
const dirsToCopy = ['js', 'css', 'assets'];

for (const file of filesToCopy) {
  const src = path.join(ROOT, file);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(WWW, file));
    console.log(`  ✓ Copied ${file}`);
  }
}

for (const dir of dirsToCopy) {
  const src = path.join(ROOT, dir);
  if (fs.existsSync(src)) {
    copyRecursive(src, path.join(WWW, dir));
    console.log(`  ✓ Copied directory ${dir}`);
  }
}

console.log('✅ www/ build complete and ready for Capacitor sync!');
