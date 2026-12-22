export const palette = {background:'#173D32',foreground:'#FAF7F0',accent:'#D4B272'};
export const symbols = {sparkle:'✦',moon:'☾',gift:'🎁',heart:'♥',none:''};
export const animations = ['none','sparkles','snow','confetti'];
export function validHex(value){return typeof value==='string'&&/^#[0-9a-f]{6}$/i.test(value);}
function luminance(hex){
 const rgb=hex.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4);
 return rgb[0]*0.2126+rgb[1]*0.7152+rgb[2]*0.0722;
}
export function contrast(a,b){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);}
export function colours(config){
 const background=validHex(config.background)?config.background:palette.background;
 let foreground=validHex(config.foreground)?config.foreground:palette.foreground;
 if(contrast(background,foreground)<4.5)foreground=contrast(background,'#FFFFFF')>=contrast(background,'#000000')?'#FFFFFF':'#000000';
 return {background,foreground,accent:validHex(config.accent)?config.accent:palette.accent};
}
export function lagosDate(now=new Date()){
 const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Lagos',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
 const get=type=>parts.find(p=>p.type===type).value;
 return get('year')+'-'+get('month')+'-'+get('day');
}
export function validDate(value){
 return typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(Date.parse(value+'T12:00:00Z'))&&new Date(value+'T12:00:00Z').toISOString().slice(0,10)===value;
}
export function isActive(config,now=new Date()){
 if(!config||config.enabled!==true||typeof config.heading!=='string'||!config.heading.trim()||!validDate(config.startDate)||!validDate(config.endDate))return false;
 const today=lagosDate(now);
 return config.startDate<=today&&today<=config.endDate;
}
