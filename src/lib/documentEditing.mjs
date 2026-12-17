export function formatSelection(value,start,end,format){
 const a=Math.max(0,Math.min(value.length,start)),b=Math.max(a,Math.min(value.length,end));let selected=value.slice(a,b),replacement;
 const markers={bold:['**','**'],italic:['*','*'],underline:['<u>','</u>']};
 if(markers[format]){const [before,after]=markers[format];replacement=before+selected+after;return {value:value.slice(0,a)+replacement+value.slice(b),start:a+before.length,end:a+before.length+selected.length};}
 const prefix=format==='heading'?'### ':format==='number'?'1. ':'- ';
 replacement=selected.split('\n').map((line,i)=>(format==='number'?`${i+1}. `:prefix)+line).join('\n');
 return {value:value.slice(0,a)+replacement+value.slice(b),start:a,end:a+replacement.length};
}
