const ejs = require('ejs');
const fs = require('fs');

try {
  const tmpl = fs.readFileSync('/Users/violet/Downloads/resolve/views/home.ejs', 'utf-8');
  ejs.compile(tmpl, { filename: '/Users/violet/Downloads/resolve/views/home.ejs' });
  console.log('Successfully compiled.');
} catch (e) {
  console.error(e.message);
}
