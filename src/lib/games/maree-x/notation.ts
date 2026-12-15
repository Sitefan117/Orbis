/** Keep multiplication dots between numbers, omit them next to the unknown. */
export function algebraNotation(text:string):string {
 return text
  .replace(/\(([−-]?\d+\/\d+)\)\s*·\s*x\b/g,'($1)x')
  .replace(/([−-]?\d+(?:[.,]\d+|\/\d+)?)\s*·\s*x\b/g,(_,n:string)=>n.includes('/')?`(${n})x`:`${n}x`)
  .replace(/\bx\s*·\s*(\d+(?:[.,]\d+|\/\d+)?)/g,(_,n:string)=>n.includes('/')?`(${n})x`:`${n}x`)
  .replace(/(^|[^\d/(])([−-]?\d+\/\d+)x\b/g,'$1($2)x');
}
