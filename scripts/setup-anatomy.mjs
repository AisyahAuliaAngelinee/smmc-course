import {execFileSync} from 'node:child_process';
import {existsSync,mkdirSync,cpSync} from 'node:fs';
import {resolve} from 'node:path';
const root=resolve(import.meta.dirname,'..'),vendor=resolve(root,'vendor/human-atlas-3d');
if(!existsSync(vendor)){mkdirSync(resolve(root,'vendor'),{recursive:true});execFileSync('git',['clone','https://github.com/wangzh12023/human-atlas-3d.git',vendor],{stdio:'inherit'})}
execFileSync('npm',['ci'],{cwd:vendor,stdio:'inherit'});
execFileSync('npm',['run','check:assets'],{cwd:vendor,stdio:'inherit'});
execFileSync('npm',['run','build'],{cwd:vendor,stdio:'inherit'});
if(!existsSync(resolve(vendor,'dist/ATTRIBUTION.md')))throw Error('Missing upstream attribution; integration stopped');
cpSync(resolve(vendor,'dist'),resolve(root,'client/public/anatomy'),{recursive:true});
console.log('Atlas ready. Set NEXT_PUBLIC_ANATOMY_URL=/anatomy/index.html and restart client.');
