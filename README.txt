LocalBytes website

Serve index.html as the static page. Windows downloads use the latest LocalBytes.exe release on GitHub. Upload executable/LocalBytes.exe as the release asset when publishing a new version. On static hosting, visitors send their completed forms through their own email app.

To send directly, extract the package to a Node 22 or newer host and run npm ci followed by npm start. Set SMTP_HOST, SMTP_USER, SMTP_PASS and SMTP_PORT in the host's private environment. Port 587 uses STARTTLS and port 465 uses TLS. The default sender is support@localbytes.eu. Set SMTP_FROM if your mail provider requires a different verified sender. Serve this app behind HTTPS and route the whole site to its PORT (default 3000). Apply per-client rate limits at the proxy if applicable. Never place passwords in index.html. The server sends only to support@localbytes.eu and uses the visitor's email as Reply-To.

Direct links
https://localbytes.eu/#advertise
https://localbytes.eu/#question

