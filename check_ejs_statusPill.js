const ejs = require('ejs');
const fs = require('fs');
try {
  const tmpl = fs.readFileSync('/Users/violet/Downloads/resolve/views/partials/statusPill.ejs', 'utf-8');
  ejs.compile(tmpl, { filename: '/Users/violet/Downloads/resolve/views/partials/statusPill.ejs' });
  console.log('Successfully compiled statusPill.');
} catch (e) {
  console.error(e.message);
}
