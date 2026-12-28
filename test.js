const assert=require('assert'), fs=require('fs');
const {parseCSV,search}=require('./search.js');
const data=parseCSV(fs.readFileSync('companies.csv','utf8'));
const top=q=>(search(data,q)[0]||{}).c;
assert.strictEqual(data.length,600);
for(const q of ['chandika textiles','chandka textils','chandika textlies','chan dika textiles'])
  assert.match(top(q).name,/^Chandika Textiles/,q);
assert.strictEqual(top('everline foods').old_name,'Everline Foods Pvt Ltd');
assert.strictEqual(top('u63241up2023ptc100000').name,'Chandika Textiles Private Limited');
assert.strictEqual(top('100411').name,'Quillon Agro India Private Limited');
assert.strictEqual(search(data,'xqzvw').length,0);
assert.strictEqual(search(data,'private limited').length,0);
console.log('All search checks passed');
