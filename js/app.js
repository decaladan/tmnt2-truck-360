var app ={

	/*DOM ELEMENTS */
	container : document.getElementById("container"),
	wrapper : document.getElementById('wrapper'),
	state : 0,
	initialized : false,
	//*GLOBAL VIDEO texture */

	/*---------------------------------------------------
		INITIALIZER
	--------------------------------------------------*/
	init:function(){
		
		// for trailer playback on main screens
		app.trailerBtn = document.getElementById("loc-trailer");
		// delay fix for mobile devices
		FastClick.attach(document.body);
		// init preload of the site
		app.initPreload();
		// add all localisation copy to DOM elements
		app.initUIView();
		// add stats if debug is true in settings.js
		app.intiStats();

		//app.initVideoTags();
	},


	initPreload : function(){
		// CHECK WEBGL VIDEO TEXTURE SUPPORT
		if((Detectizr.browser.name === "edge") || (Detectizr.browser.name === "ie")) THREE.noVideoTextureSupport = true;

		// edit the manifest depending on devices
	   if(Detectizr.device.type != "desktop")	app.editManifest();
		// start Assetmanager
		app.preloader = new AssetManager( settings.manifest);
		// wait for preloader to finish loading all assets
		app.preloader.dispatcher.addEventlistener("COMPLETE_EVENT",app.onAssetsReady);
		// show the preloader
		app.preloader.view = true;
		// init the preloader
		app.preloader.init();
	},

	initUIView : function(){
		app.uiView = new UIView();
		app.uiView.dispatcher.addEventlistener("EVENT_HIDE_TRAILER",app.onHideTrailer);
		app.uiView.dispatcher.addEventlistener("EVENT_SHOW_TRAILER",app.onShowTrailer);
		app.uiView.init();
	},

	intiStats:function(){
		if(settings.debug){
			app.stats = new Stats();
			app.stats.setMode(0);

			app.stats.domElement.style.position = 'fixed';
			app.stats.domElement.style.left = '0px';
			app.stats.domElement.style.top = '100px';

			document.body.appendChild( app.stats.domElement );
		}
	},

	
	/* --------------------------------------------------*/



	/*---------------------------------------------------
	EVENT HANDLERS
	--------------------------------------------------*/
	onAssetsReady:function(event){
		if(!app.initialized){
			// start truck
			app.initTruck();
			// start sound manager
			app.initSoundManager();
			// start sounds
			app.initSound();
			// start interior
			app.initInterior();
			// start hotposts
			app.initHotSpots();
			// start overlay
			app.initOverlay();
			// bind events
			app.bindEvents();
			app.initialized = true;


			//mobile title treatment tweak

			if(Detectizr.device.type === "mobile"){
				$(".logo").addClass("logo--extraIndex");
				TweenMax.from($(".logo"),0.5,{opacity:0,delay:3});
			}
		}
	
	},
	

	onVisibilityChange:function(){
		if(document.hidden){
			app.soundManager.muteAll();
			if(document.getElementById("loc-youtubeTrailer").style.display === 'block') app.uiView.youtubeVideo.pause();
		}else{
			if(document.getElementById("loc-youtubeTrailer").style.display === 'block'){
				app.uiView.youtubeVideo.pause();
			}else{
				app.soundManager.unMute();
			}
		}
	},

	onResize:function(event){
		app.truck.resize();
		app.interior.resize();
		app.hotspots.videoData = app.truck.getVideoData();
	},

	onOrientationChange : function(event){
		app.truck.orientationchange();
		app.interior.orientationchange();
	},

	onHotSpotClicked:function(event,data){
		app.currentData = data;
		switch(data.action){
			case "showInterior" : app.onShowInterior(); console.log('entering interior'); break;
			case "showOverlay" : app.truck.unBindEvents(); app.overlay.show(data.index,data.section); break;
			case "showAnimation" :app.hotspots.hide(); app.truck.playTo(data,"showAnimation"); break;
		}
	},

	onOverlayClosed:function(event){
		
		if(app.state === 0) app.truck.bindEvents();
		
		else app.interior.onOverlayClosed();
		
	},

	onVideoReady:function(event){
		app.animate();
		app.onResize();
		app.hotspots.show();
	},

	onShowTrailer : function(event){
		app.sound.forceMute();
		app.soundManager.muteAll();
	},

	onHideTrailer : function(event){
		app.sound.unForceMute();
		app.soundManager.unMute();
	},
	
	onInteriorReady : function(){
		app.interior.resize();
	},
	
	onShowInterior : function(){
		app.state = 1;
		app.truck.hide();
		app.hotspots.hide();
		app.truck.unBindEvents();
		app.interior.comingFromOutside  = true;

		app.interior.showSection(0);
		
		//app.interior.show();
		//app.interior.intro();
		// app.onResize();
	},

	onExitInterior : function(){
		app.hotspots.show();
		app.truck.bindEvents();
		app.truck.show();
		app.onResize();
		app.state = 0;
	},
	
	onExteriorAnimationDone : function(){
		app.hotspots.show();
		app.truck.unBindEvents(); 
		app.overlay.show(app.currentData.index,app.currentData.section);
	},

	/*--------------------------------------------*/
	
	/*---------------------------------------------------
	FUNCTIONS
	--------------------------------------------------*/
	editManifest : function() {
	//	settings.manifest.manifest = settings.manifest.manifestMobile
		var size = "";
		var type = "";
		if(Detectizr.device.type === "desktop"){
			size = settings.resolutionDesktop;
		}else{
			size = settings.resolutionMobile;
		}

		if( (Detectizr.browser.name  === "firefox") || (Detectizr.browser.name  === "chrome") && ( Detectizr.os != "ios") ){
			settings.videoType = settings.videoTypeChrome;
			type = ".webm";
		}
		else{
			settings.videoType = settings.videoTypeOthers;
			type = ".mp4";
		}

		settings.manifest.manifest[0].src += size + type;
		// interior now has full path in settings, no need to append
	},
	
	initTruck : function(){
		console.log("init truck");
		if(Detectizr.device.type != "desktop") {
			app.truck = new Truck(settings.videoData,app.container);
			app.truck.src = app.preloader.getAsset("video360").src;
		}else{
			app.truck = new TruckDesktop(settings.videoData,app.container);
		}
		app.truck.type = settings.manifest.manifest[0].type;

		app.truck.dispatcher.addEventlistener("VIDEO_READY",app.onVideoReady);
		app.truck.dispatcher.addEventlistener("ANIMATION_COMPLETE",app.onExteriorAnimationDone);
		app.truck.init();
	},
	
	initSoundManager : function(){
		app.soundManager = new SoundManager();
	},

	initSound:function(){
		app.sound = new SoundPlayer();
		app.sound.init();
		// play horn
		app.soundManager.play("horn_blast");
	},

	initInterior : function(){
		console.log('init interior');
		app.interior = new Interior(settings.interior, app.container);
		app.interior.dispatcher.addEventlistener("OUTRO_COMPLETE",app.onExitInterior);
		app.interior.dispatcher.addEventlistener("HOTSPOT_CLICKED",app.onHotSpotClicked);
		app.interior.init();
	},

	initHotSpots:function(){
		console.log('ADDING HOTSPOTS');
		app.hotspots = new Hotspots(settings.hotspotData, app.container, 'exterior');

		app.hotspots.dispatcher.addEventlistener("HOTSPOT_CLICK",app.onHotSpotClicked);

		app.hotspots.videoData = app.truck.getVideoData();

		app.hotspots.data.hotspots.forEach( function(element){
			element.img = app.preloader.getAsset(element.manifestId,true);
		});
		
		app.hotspots.hide();
		app.hotspots.init();
	},
	
	initOverlay:function(){
		app.overlay = new Overlay(settings.hotspotData,app.container);
		app.overlay.dispatcher.addEventlistener("OVERLAY_HIDE",app.onOverlayClosed);
		app.overlay.init();
	},
	

	
	getVisisibilityEvent:function(){
		if (typeof document.hidden !== "undefined") {
			app.hidden = "hidden";
			app.visibilityChange = "visibilitychange";
		} else if (typeof document.mozHidden !== "undefined") {
			app.hidden = "mozHidden";
			app.visibilityChange = "mozvisibilitychange";
		} else if (typeof document.msHidden !== "undefined") {
			app.hidden = "msHidden";
			app.visibilityChange = "msvisibilitychange";
		} else if (typeof document.webkitHidden !== "undefined") {
			app.hidden = "webkitHidden";
			app.visibilityChange = "webkitvisibilitychange";
		}
	},
	
	
	mobHoverRemove:function(thisEl) {
		$(thisEl).css({'pointer-events': 'none'}).css({'pointer-events': 'all'});
	},
	
	bindEvents:function(){
		app.getVisisibilityEvent();
		
		document.addEventListener(app.visibilityChange, app.onVisibilityChange, false);
		window.addEventListener('resize', app.onResize, false);

		if(Detectizr.device.type == "desktop"){
			window.addEventListener("orientationchange", app.onOrientationChange);
		}
	},

	showInterior : function(){
		app.state = 1;
		app.hotspots.hide();
		app.truck.hide();
	},

	/*---------------------------------------------------
	RENDER
	--------------------------------------------------*/
	
	animate:function (){
		settings.fps.now = Date.now();
		settings.fps.delta = settings.fps.now - settings.fps.then;
		if (settings.fps.delta > settings.fps.interval) {
			if(settings.debug) app.stats.update();
				if(app.state === 0){
					app.truck.render();
					app.hotspots.render((Detectizr.device.type === "desktop") ? app.truck.info.time : app.truck.video.currentTime);
				}else{
					app.interior.render();
				}
			settings.fps.then = settings.fps.now - (settings.fps.delta % settings.fps.interval);
		}
		requestAnimationFrame(app.animate);
	},
};

window.onload = app.init;

Function.prototype.bind = function(scope) {
	var _function = this;

	return function() {
		return _function.apply(scope, arguments);
	};

};
THREE.noVideoTextureSupport = false;

THREE.VideoTexture = function ( video,width,height, mapping, wrapS, wrapT, magFilter, minFilter, format, type, anisotropy ) {
	if (THREE.noVideoTextureSupport){
		this.width = width;
		this.height = height;
        this.video = video;
        this.ctx2d = document.createElement('canvas').getContext('2d');
        this.canvas = this.ctx2d.canvas;
        this.canvas.width  = width;
        this.canvas.height = height;
        this.ctx2d.drawImage(this.video, 0, 0, this.width, this.height);
        THREE.Texture.call( this, this.canvas, mapping, wrapS, wrapT, magFilter, minFilter, format, type, anisotropy );
    } else {
		THREE.Texture.call( this, video, mapping, wrapS, wrapT, magFilter, minFilter, format, type, anisotropy );
	}
    this.generateMipmaps = false;
    var scope = this;

    if (THREE.noVideoTextureSupport) {
        function update() {
            requestAnimationFrame( update );
            if ( video.readyState >= video.HAVE_CURRENT_DATA ) {
            	scope.ctx2d.drawImage(scope.video, 0, 0, scope.width,scope.height);
                scope.needsUpdate = true;
            }
        }
    } else {
        function update() {
            requestAnimationFrame( update );
            if ( video.readyState >= video.HAVE_CURRENT_DATA ) {
                scope.needsUpdate = true;
            }
        }
    }
    update();
};

THREE.VideoTexture.prototype = Object.create( THREE.Texture.prototype );
THREE.VideoTexture.prototype.constructor = THREE.VideoTexture;




(function() {
	var method;
	var noop = function () {};
	var methods = [
		'assert', 'clear', 'count', 'debug', 'dir', 'dirxml', 'error',
		'exception', 'group', 'groupCollapsed', 'groupEnd', 'info', 'log',
		'markTimeline', 'profile', 'profileEnd', 'table', 'time', 'timeEnd',
		'timeline', 'timelineEnd', 'timeStamp', 'trace', 'warn'
	];
	var length = methods.length;
	var console = (window.console = window.console || {});

	while (length--) {
		method = methods[length];

		// Only stub undefined methods.
		if (!console[method]) {
			console[method] = noop;
		}
	}
}());


