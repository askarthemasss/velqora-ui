/** Stable UTF-16 fallback for malformed imported IDs; valid URI encodings
 * can never contain the literal colon prefix, avoiding collisions. */
export function domKey(value:string):string {
  try{return encodeURIComponent(value);}
  catch{return ':u'+Array.from({length:value.length},(_,i)=>value.charCodeAt(i).toString(16).padStart(4,'0')).join('');}
}
export function fragmentKey(value:string):string|null {
  try{return encodeURIComponent(value);}catch{return null;}
}
