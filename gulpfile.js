require('dotenv').config();

const { src, dest, watch, series, parallel } = require('gulp');
const sass = require('gulp-sass')(require('sass'));
const sourcemaps = require('gulp-sourcemaps');
const postcss = require('gulp-postcss');
const autoprefixer = require('autoprefixer');
const cssnano = require('cssnano');
const concat = require('gulp-concat');
const terser = require('gulp-terser');
const vinylFtp = require('vinyl-ftp');
const log = require('fancy-log');

// --------------------
// Paths (upravené)
// --------------------
const paths = {
	scss: 'app/scss/**/*.scss',   // všechno ve složce i podsložkách
	js: 'app/js/*.js',
	dist: 'dist',
};

// --------------------
// Styles
// --------------------
function styles() {
	return src(paths.scss, { sourcemaps: true })
		.pipe(sourcemaps.init())
		.pipe(sass().on('error', sass.logError))
		.pipe(postcss([autoprefixer(), cssnano()]))
		.pipe(concat('style.min.css'))
		.pipe(sourcemaps.write('.'))
		.pipe(dest(paths.dist));
}

// --------------------
// Scripts
// --------------------
function scripts() {
	return src(paths.js, { sourcemaps: true })
		.pipe(sourcemaps.init())
		.pipe(concat('bundle.min.js'))
		.pipe(terser())
		.pipe(sourcemaps.write('.'))
		.pipe(dest(paths.dist));
}

// --------------------
// Deploy (manuální)
// --------------------
function deploy() {
	const conn = vinylFtp.create({
		host: process.env.FTP_HOST,
		user: process.env.FTP_USER,
		password: process.env.FTP_PASS,
		parallel: 5,
		log: log,
		// Poznámka: pokud máš problémy s IPv6, řeš to jinde; family:4 by se
		// mělo nastavovat při socket() konfiguraci, vinyl-ftp nastavení se liší.
	});

	const remotePath = process.env.FTP_PATH || '/';

	return src(`${paths.dist}/**/*`, { buffer: false })
		.pipe(conn.newer(remotePath))
		.pipe(conn.dest(remotePath));
}

// --------------------
// Watcher — vrací watcher
// --------------------
function watchFiles() {
	// vrací watcher, aby gulp task mohl běžet správně
	return watch(paths.scss, series(styles));
	// pokud chceš zároveň JS:
	// return watch([paths.scss, paths.js], parallel(styles, scripts));
}

// --------------------
// Watch + deploy (pokud opravdu chceš deploy při změně — ne doporučeno)
// --------------------
function watchAndDeploy() {
	return watch(paths.scss, series(styles, deploy));
}

// --------------------
// Exports
// --------------------
exports.styles = styles;
exports.scripts = scripts;
exports.deploy = deploy;

// dev = build + watch (bez FTP)
exports.dev = series(parallel(styles, scripts), watchFiles);

// pokud potřebuješ watch s deploy (opatrně)
exports.watchDeploy = series(parallel(styles, scripts), watchAndDeploy);

// default = build (bez trvalého watch)
exports.default = series(parallel(styles, scripts));
