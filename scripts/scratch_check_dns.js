const dns = require('dns');

dns.resolve4('masterapis.chotabeta.com', (err, addresses) => {
  if (err) {
    console.error('IPv4 lookup failed:', err.message);
  } else {
    console.log('IPv4 Addresses:', addresses);
    if (addresses.length > 0) {
      dns.reverse(addresses[0], (revErr, hostnames) => {
        if (revErr) {
          console.log('Reverse lookup failed:', revErr.message);
        } else {
          console.log('Hostnames:', hostnames);
        }
      });
    }
  }
});
