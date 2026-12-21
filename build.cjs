const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8');
fs.mkdirSync('dist',{recursive:true});
const js=require('esbuild').buildSync({entryPoints:['world.js'],bundle:true,minify:true,write:false,legalComments:'inline'}).outputFiles[0].text;
let source=read('ref/index2.html').replace(/<!--[\s\S]*?-->/g,'');
let game=source.slice(source.indexOf('<div id="page"'),source.indexOf('<script')).replace(/<div id="giftShopDiv"[\s\S]*?<\/div>/,'').replace('Paperclips: ','<label>Total paperclips</label>').replace('>Wire</button>','>Buy wire</button>').replace('>lower</button>','>−</button>').replace('>raise</button>','>+</button>');
const scripts=['combat','globals','projects','main'].map(n=>`<script>${require('./adapt.cjs')(n,read('ref/'+n+'.js')).replaceAll('"threnody.mp3"','"data:audio/mpeg;base64,'+fs.readFileSync('ref/threnody.mp3').toString('base64')+String.fromCharCode(34))}</script>`).join('\n');
fs.writeFileSync('dist/index.html',`<!doctype html><html lang="en"><meta charset="utf-8"><title>Universal Paperclips 3D</title><link rel="icon" type="image/svg+xml" sizes="any" href="data:image/svg+xml;base64,${fs.readFileSync('favicon.svg').toString('base64')}"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${read('ref/interface.css').split('.projectButton {')[0]}\n${read('style.css')}</style><body>${read('ui.html')}${game}</div><script>${read('clock.js')}</script>${scripts}<script>${js.replace(/<\/script/gi,'<\\/script')}</script></body></html>`);
fs.copyFileSync('node_modules/three/LICENSE','dist/three-LICENSE.txt');

