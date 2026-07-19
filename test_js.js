const fs = require('fs');
let html = fs.readFileSync('public/index.html', 'utf8');
let scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/g);
if (scriptMatch) {
  scriptMatch.forEach((s, i) => {
    let js = s.replace('<script>', '').replace('</script>', '');
    fs.writeFileSync('test_extracted_' + i + '.js', js);
  });
}
