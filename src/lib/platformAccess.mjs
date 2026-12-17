export function usesEnterpriseWorkspace(nav,pathname){
 return ['dashboard','compliance','settings','project'].includes(nav)||(nav==='drive'&&pathname==='/documents');
}
