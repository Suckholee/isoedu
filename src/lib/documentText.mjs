const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
export function documentTextHtml(value){
 const inline=text=>escape(text).replace(/\*\*([^*\n]+)\*\*/g,'<strong>$1</strong>').replace(/\*([^*\n]+)\*/g,'<em>$1</em>').replace(/&lt;u&gt;([^\n]*?)&lt;\/u&gt;/g,'<u>$1</u>');
 return String(value||'').split('\n').map(line=>{const heading=/^(#{1,6})\s+(.+)$/.exec(line);if(heading)return `<h${heading[1].length} style="font-weight:700;margin:8px 0">${inline(heading[2])}</h${heading[1].length}>`;return `<div>${inline(line)||'<br>'}</div>`;}).join('');
}
