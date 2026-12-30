const fs=require('fs'),vm=require('vm');const s=fs.readFileSync(process.argv[2],'utf8');
let i=s.indexOf('rot:`',442000);let j=i,d=0;
// walk back to the opening brace of the whole table
let st=s.lastIndexOf('={',i);
function end(k){let dep=0,q=null;for(let p=k;p<s.length;p++){const c=s[p];if(q){if(c===q)q=null;continue}if(c==='`'||c==='"'||c==="'"){q=c;continue}if(c==='{')dep++;if(c==='}'){dep--;if(!dep)return p+1}}}
const e=end(st+1);const lit=s.slice(st+1,e);console.log(s.slice(st-20,st+120),lit.length);
const o=vm.runInNewContext('('+lit+')',Object.create(null),{timeout:5000});
for(const k in o)console.log(k,o[k].duration,o[k].loop,o[k].travel,o[k].frames,o[k].hands,(o[k].bones||[]).length);
fs.writeFileSync(process.argv[3],JSON.stringify(o));
