# Secret Squirrel

The coming soon website for Secret Squirrel, a planned place to stay on East Fork Road in Harrodsburg, Kentucky.

It runs on Node.js 18 or newer and has nothing else to install.

## Run it

```
npm start
```

Then open http://localhost:3000. To use another port on Linux or Mac:

```
PORT=8080 npm start
```

## Put it on a server

1. Copy this folder to the server.
2. Keep it running with a process manager, such as `pm2 start server.js --name secret-squirrel`, or your host's Node.js app panel. The start file is `server.js`.
3. Point your domain at the server and turn on HTTPS. The app itself speaks plain HTTP, so HTTPS comes from your host or from a proxy such as Caddy or nginx.

If a proxy on the same machine sits in front, set `HOST=127.0.0.1` so the app can't be reached around it.

## Change it

- `public/index.html` is the main page.
- `public/site.js` has the email and phone at the top.
- `public/privacy.html` and `public/terms.html` are the policies. Update them if you add a contact form, analytics, ads, bookings or payments.
- `public/style.css` is the design.

## Rights

The videos and text belong to Secret Squirrel and are not licensed for reuse. The squirrel print and the photos of Old Fort Harrod, Shaker Village and Herrington Lake come from Wikimedia Commons under the licenses credited at the bottom of the main page. Keep those credits.
