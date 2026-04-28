const ejs = require('ejs');
try {
  ejs.compile('<%\n /* <%- */ \n%>');
  console.log('Case 1 ok');
} catch(e) {
  console.error('Case 1 failed: ' + e.message);
}
