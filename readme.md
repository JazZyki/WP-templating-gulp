# Gulp task runner

It compiles SCSS, minifies JS files and uploads them, with images folder to FTPs server, on whitch runs WordPress instalation. It ensure better work with scss and JS/jQuery on wordpress.

## Steps to go:
 1: clone the repo
 2: in project folder run `npm install` to install all packages needed to compile files
 3: create separate .local.env and enter
        FTP_HOST,
		FTP_USER,
		FTP_PASS,
        FTP_PATH  <-- the path to the future distiled folder you will address in header
 4: `npx run watchDeploy` will start gulp and will distile css and js and upload them to FTP you set up in .local.env