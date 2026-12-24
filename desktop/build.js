// Builds the Windows app: dist/Orbit-Setup.exe. Needs Node and makensis (NSIS).
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const here = __dirname, dist = path.join(here, 'dist'), stage = path.join(dist, 'stage');
const pkg = require('./package.json');

(async () => {
  const { packager } = await import('@electron/packager');
  fs.rmSync(dist, { recursive: true, force: true });
  fs.mkdirSync(path.join(stage, 'web'), { recursive: true });
  for (const f of ['index.html', 'icon.png']) fs.copyFileSync(path.join(here, '..', f), path.join(stage, 'web', f));
  fs.copyFileSync(path.join(here, 'main.js'), path.join(stage, 'main.js'));
  const { devDependencies, scripts, ...meta } = pkg;
  fs.writeFileSync(path.join(stage, 'package.json'), JSON.stringify(meta, null, 2));
  const electronVersion = require('./node_modules/electron/package.json').version;
  const [out] = await packager({
    dir: stage, out: dist, name: 'Orbit', platform: 'win32', arch: 'x64', electronVersion, asar: true, overwrite: true,
    icon: path.join(here, 'icon.ico'), win32metadata: { CompanyName: 'Orbit', FileDescription: 'Orbit Simulator', ProductName: 'Orbit Simulator' },
  });
  const loc = path.join(out, 'locales');
  for (const f of fs.readdirSync(loc)) if (f !== 'en-US.pak') fs.rmSync(path.join(loc, f));
  fs.rmSync(path.join(out, 'dxcompiler.dll'), { force: true }); // only WebGPU needs it; keeps the installer under GitHub's 100 MiB file limit
  execFileSync('makensis', ['-V2', `-DSRC=${out}`, `-DVERSION=${pkg.version}`, `-DOUT=${path.join(dist, 'Orbit-Setup.exe')}`, path.join(here, 'installer.nsi')], { stdio: 'inherit' });
  console.log('Built dist/Orbit-Setup.exe', (fs.statSync(path.join(dist, 'Orbit-Setup.exe')).size / 1e6).toFixed(1) + ' MB');
})().catch((e) => { console.error(e); process.exit(1); });
