const fs = require('fs');
let html = fs.readFileSync('public/index.html', 'utf8');

// Find the start of the injected functions
const actualMarker = html.match(/\/\/\s*.[^N]*NEW JWT API FUNCTIONS/);

if (actualMarker) {
  const startIdx = html.indexOf(actualMarker[0]);
  // Find the next </script> after the injected code
  const endScriptIdx = html.indexOf('</script>', startIdx);
  
  if (startIdx !== -1 && endScriptIdx !== -1) {
    // Extract the injected code
    const injectedCode = html.substring(startIdx, endScriptIdx);
    
    // Remove it from the current location and restore </script> for chart.js
    html = html.substring(0, startIdx) + '</script>' + html.substring(endScriptIdx + 9);
    
    // Now append the injected code to the LAST </script>
    const lastScriptIdx = html.lastIndexOf('</script>');
    if (lastScriptIdx !== -1) {
      html = html.substring(0, lastScriptIdx) + '\n' + injectedCode + '\n</script>' + html.substring(lastScriptIdx + 9);
    }
    
    fs.writeFileSync('public/index.html', html, 'utf8');
    console.log('Fixed script tags');
  } else {
    console.log('Could not find bounds');
  }
} else {
  console.log('Marker not found');
}
