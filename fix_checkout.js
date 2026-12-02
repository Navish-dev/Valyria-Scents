var fs = require('fs');
var src = fs.readFileSync('js/checkout.js', 'utf8');

// Remove the redundant stripe-elements double-toggle block from togglePaymentFields
var before = src.length;
var marker = '    // Hide Stripe Elements when not selected';
var idx = src.indexOf(marker);
if (idx !== -1) {
  // find the closing brace of this if block
  var end = src.indexOf('\n    var note', idx);
  if (end !== -1) {
    src = src.slice(0, idx) + src.slice(end + 1);
    console.log('Removed redundant block (' + (before - src.length) + ' chars removed)');
  } else {
    console.log('Could not find end marker');
  }
} else {
  console.log('Block not found (may already be removed)');
}

fs.writeFileSync('js/checkout.js', src, 'utf8');
console.log('Done. Lines:', src.split('\n').length);
