// Gulpfile FINAL — compatível com Node atual + imagemin 7.1.0
const { src, dest, series, parallel, watch } = require("gulp");
const gulpSass = require("gulp-sass")(require("sass"));
const terser = require("gulp-terser");
const sourcemaps = require("gulp-sourcemaps");
const fs = require("fs");
const pathModule = require("path");
const imagemin = require("gulp-imagemin");

// Caminhos
const paths = {
    scss: "src/scss/**/*.scss",
    js: "src/js/**/*.js",
    images: "src/images/**/*.{png,jpg,jpeg,gif,svg}",
    distCss: "dist/css",
    distJs: "dist/js",
    distImages: "dist/images",
};

// LIMPAR PASTA DIST (sem del)
function clean(done) {
    const distPath = "./dist";

    if (fs.existsSync(distPath)) {
        fs.rmSync(distPath, { recursive: true, force: true });
    }

    done();
}

// SASS
function styles() {
    return src(paths.scss)
    .pipe(sourcemaps.init())
    .pipe(gulpSass({ outputStyle: "compressed" }).on("error", gulpSass.logError))
    .pipe(sourcemaps.write("."))
    .pipe(dest(paths.distCss));
}

// JS
function scripts() {
    return src(paths.js)
    .pipe(sourcemaps.init())
    .pipe(terser())
    .pipe(sourcemaps.write("."))
    .pipe(dest(paths.distJs));
}

// IMAGENS (funciona com imagemin 7.1.0)
function images() {
    return src(paths.images)
    .pipe(
    imagemin(
        [
            imagemin.mozjpeg({ quality: 75 }),
            imagemin.optipng({ optimizationLevel: 5 }),
            imagemin.svgo({ plugins: [{ removeViewBox: false }] })
        ],
        { verbose: true }
    )
    )
    .pipe(dest(paths.distImages));
}

// WATCH
function devWatch() {
    watch(paths.scss, styles);
    watch(paths.js, scripts);
    watch(paths.images, images);
}

exports.clean = clean;
exports.styles = styles;
exports.scripts = scripts;
exports.images = images;

exports.build = series(clean, parallel(styles, scripts, images));
exports.default = series(clean, parallel(styles, scripts, images), devWatch);
