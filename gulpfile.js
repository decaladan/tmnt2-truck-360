"use strict";

var gulp = require('gulp');
var maps = require('gulp-sourcemaps');
var minifyCss = require('gulp-minify-css');
var concat = require('gulp-concat');
var uglify = require('gulp-uglify');
var del = require('del');
var rename = require('gulp-rename');
var concatCss = require('gulp-concat-css');
var ignore = require('gulp-ignore');
var gutil = require('gulp-util');
var jshint = require('gulp-jshint');
var stylish = require('jshint-stylish');
var inject = require('gulp-inject');
var autoprefixer = require('gulp-autoprefixer');
var cleanCSS = require('gulp-clean-css');

gulp.task('test', function(){
	console.log('This is simply a test. HI!');
});

gulp.task('lint', function() {
  return gulp.src([
				"js/views/Dispatcher.js",
				"js/views/AssetManager.js",
				"js/views/SoundManager.js",
				"js/views/PreloadView.js",
				"js/views/YTVid.js",
				"js/views/Video5.js",
				"js/views/Truck.js",
				"js/views/Interior.js",
				"js/views/Hotspots.js",
				"js/views/Overlay.js",
				"js/views/SoundPlayer.js",
				"js/app.js"])
    .pipe(jshint())
    .pipe(jshint.reporter(stylish));
});


gulp.task('concatScripts', function() {
   return	gulp.src([
					'js/vendor/jquery-1.12.2.min.js',
					'js/vendor/fastclick.js',
					'js/vendor/three.min.js',
					'js/vendor/howler.js',
					'js/vendor/stats.min.js',
					'js/vendor/TweenMax.min.js',
					'js/vendor/detectizr.min.js',
					'js/vendor/preloadjs-0.6.2.min.js',
					"js/views/Dispatcher.js",
					"js/views/AssetManager.js",
					"js/views/SoundManager.js",
					"js/views/PreloadView.js",
					"js/views/YTVid.js",
					"js/views/Video5.js",
					"js/views/Truck.js",
					"js/views/Interior.js",
					"js/views/Hotspots.js",
					"js/views/Overlay.js",
					"js/views/SoundPlayer.js",
					"js/app.js", ])
    .pipe(maps.init())
    .pipe(concat('all.js'))
    .pipe(maps.write('./'))
    .pipe(gulp.dest('build/js/'));
});

gulp.task("minifyScripts", ["concatScripts"], function() {
  return gulp.src("build/js/all.js")
    .pipe(uglify().on('error', gutil.log))
    .pipe(uglify())
    .pipe(rename('all.min.js'))
    .pipe(gulp.dest('build/js/'));
});

gulp.task('clean', function() {
  del(['build']);
});

gulp.task("build", ['minifyScripts'], function() {
  return gulp.src([
    'index.html',
    'favicon.ico',
    'fonts/**',
    'css/**',
    'data/**',
    'img/**',
    'sound/**',
    'vid/**',
    ], { base: './'})
     .pipe(gulp.dest('build'));
});

gulp.task('index', function () {
  var target = gulp.src('./build/index.html');
  var sources = gulp.src(['./build/js/all.min.js'], {read: false});
  return target.pipe(inject(sources))
    .pipe(gulp.dest('./build'));
});

gulp.task('cssfix', function () {
	return gulp.src('css/main.css')
		.pipe(autoprefixer({
			browsers: ['last 2 versions'],
			cascade: false
		}))
		.pipe(gulp.dest('./'));
});

gulp.task('minify-css', function() {
  return gulp.src('css/*.css')
    .pipe(cleanCSS({compatibility: 'ie8'}))
    .pipe(gulp.dest('./'));
});



gulp.task("default", ["clean", "build"], function() {
  gulp.start('index');
});
