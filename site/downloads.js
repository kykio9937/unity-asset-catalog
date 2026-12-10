'use strict';
function findDownload(x){
 const cfg=window.CATALOG_DOWNLOADS||{},exact=cfg.packages?.[x.rel];
 if(exact)return {...exact,scope:'package',relativePath:x.name};
 const matches=(cfg.directories||[]).filter(r=>typeof r.prefix==='string'&&x.rel.startsWith(r.prefix.replace(/\/+$/,'')+'/')).sort((a,b)=>b.prefix.length-a.prefix.length);
 if(matches.length){const r=matches[0];return {...r,scope:'directory',relativePath:x.rel.slice(r.prefix.replace(/\/+$/,'').length+1)}}
 return cfg.defaultShare?{...cfg.defaultShare,scope:'root',relativePath:x.rel}:null;
}
function validBaiduShare(value){try{const u=new URL(value);return u.protocol==='https:'&&['pan.baidu.com','yun.baidu.com'].includes(u.hostname)&&u.pathname.startsWith('/s/')?u.href:null}catch(e){return null}}
function downloadPanel(x){
 const target=findDownload(x),url=target&&validBaiduShare(target.url);
 if(!url)return '<section class="section" id="downloadSection"><h3>百度网盘</h3><p>此资源的分享链接尚未配置。</p></section>';
 const code=typeof target.code==='string'?target.code:'';
 return `<section class="section downloadPanel" id="downloadSection"><div class="sectionTitle"><h3>百度网盘获取</h3><span class="tag">${target.scope==='package'?'该资源分享':'共享目录定位'}</span></div><p>${target.scope==='package'?'打开此资源的百度网盘分享。':'打开共享目录后，请按下方路径或文件名查找资源。'}</p><dl class="kv"><dt>文件名</dt><dd><span class="path">${esc(x.name)}</span></dd><dt>分享内路径</dt><dd><span class="path">${esc(target.relativePath)}</span></dd>${code?`<dt>提取码</dt><dd><span class="shareCode">${esc(code)}</span></dd>`:''}</dl><div class="actions"><a class="button" id="baiduShareLink" href="${esc(url)}" target="_blank" rel="noopener noreferrer">打开百度网盘 ↗</a><button id="copyDownloadName">复制文件名</button><button id="copyDownloadPath">复制网盘内路径</button>${code?'<button id="copyDownloadCode">复制提取码</button>':''}</div>${target.note?`<p class="caption">${esc(target.note)}</p>`:''}<p class="caption">${target.scope==='package'?'是否可下载以分享页状态为准。':'此链接打开共享目录，不是单文件直达下载链接。'} 百度网盘页面可能要求登录。</p></section>`;
}
const buildDetailWithoutDownloads=buildDetail;
buildDetail=function(i){
 buildDetailWithoutDownloads(i);const x=items[i];
 $('#overviewSection').insertAdjacentHTML('afterend',downloadPanel(x));
 const target=findDownload(x);if(!target||!validBaiduShare(target.url))return;
 $('#copyDownloadName').onclick=()=>copyText(x.name);
 $('#copyDownloadPath').onclick=()=>copyText(target.relativePath);
 if(target.code)$('#copyDownloadCode').onclick=()=>copyText(String(target.code));
};
