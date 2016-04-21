var app ={

	/*DOM ELEMENTS */
	container: document.getElementById("container"),
	wrapper: document.getElementById('wrapper'),

	/*---------------------------------------------------
	  INITIALIZER
	  --------------------------------------------------*/
	init:function(){
		FastClick.attach(document.body);
		app.initPreload();
		app.initLocalisation();
		app.intiStats();
	},

	initLocalisation: function(){
		// tap to start
		document.getElementById('tabToStart').innerHTML = (data.ui.tap_to_start);

		//key art
		document.getElementById('loc-keyart').src = data.nav.keyart;

		// trailer button
		if(data.nav.show_trailer_button){
			document.getElementById('loc-trailer').innerHTML = (data.nav.trailer);
		} else {
			document.getElementById('loc-trailer').style.display = 'none';
		}
		
		// book tickets 
		if(data.nav.show_book_ticket_button){
			document.getElementById('loc-book_tickets').innerHTML = (data.nav.book_tickets);
		} else {
			document.getElementById('loc-book_tickets').style.display = 'none';
		}

		// legal button
		if(data.footer.show_legal_button){
			document.getElementById('loc-legal').innerHTML = data.footer.legal;
		} else {
			document.getElementById('loc-legal').style.display = 'none';
		}

		// international release dates:
		document.getElementById('loc-release_dates').href = data.footer.loc_intl_release_dates_url;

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

	initPreload:function(){ 
		app.selectVideo();
		app.preloader = new AssetManager( settings.manifest);
		app.preloader.dispatcher.addEventlistener("COMPLETE_EVENT",app.onAssetsReady);
		app.preloader.view = true;
		app.preloader.init();
	},

	initSoundManager : function(){
		app.soundManager = new SoundManager();
	},

	initSound:function(){
		app.sound = new SoundPlayer();
		app.sound.init();
	},
	
	/* --------------------------------------------------*/



	/*---------------------------------------------------
	  EVENT HANDLERS
	  --------------------------------------------------*/
	onVisibilityChange:function(){
		if(document.hidden){
			app.soundManager.muteAll();
		}else{
			app.soundManager.unMute();
		}
	},

	onAssetsReady:function(event){
		app.wrapper.style.display = 'block';
		app.initSoundManager();
		app.initSound();
		app.initVideo();
		app.initHotSpots();
		app.initOverlay();
		app.resize();
		app.bindEvents();
	},
	
	resize:function(event){
		app.video.resize();
		app.hotspots.videoData = app.video.getVideoData();
	}, 

	onHotSpotClicked:function(event,index){
		app.video.unBindEvents();
		app.overlay.show(index);
	}, 

	onOverlayClosed:function(event){
		app.video.bindEvents();
	},

	onVideoReady:function(event){
		app.animate();
	},

	onHotSpotNavClicked:function(event,time){
		if(!app.video.animatingTo){
			app.video.playTo(time);
		}

	},

	/*--------------------------------------------*/  

	
	/*---------------------------------------------------
	  FUNCTIONS
	  --------------------------------------------------*/    

	/*--------------------------------------------------*/ 
	selectVideo : function() {
		if (Detectizr.browser.name  == "chrome"){
			settings.manifest.manifest.splice(0, 1);
			settings.videoData.type = "video/webm";
		} 
		else{
			settings.manifest.manifest.splice(1, 1);
			settings.videoData.type = "video/mp4";
		} 
	},

	initVideo:function(){
		app.video = new Video(settings.videoData,app.container);
		app.video.src = app.preloader.getAsset("video360").src;
		app.video.type = settings.manifest.manifest[0].type;
	    app.video.dispatcher.addEventlistener("VIDEO_READY",app.onVideoReady);
		app.video.init();
	},

	initHotSpots:function(){
		app.hotspots = new Hotspots(settings.hotspotData,app.container);
		app.hotspots.dispatcher.addEventlistener("HOTSPOT_CLICK",app.onHotSpotClicked);
		app.hotspots.dispatcher.addEventlistener("HOTSPOT_NAV_CLICK",app.onHotSpotNavClicked);

		app.hotspots.videoData = app.video.getVideoData();
		console.log(app.hotspots.videoData)
		app.hotspots.data.hotspots.forEach( function(element){
			element.img = app.preloader.getAsset(element.manifestId);
		});
		app.hotspots.init();
	},
	
	initOverlay:function(){
		app.overlay = new Overlay(settings.hotspotData,app.container);
		app.overlay.dispatcher.addEventlistener("OVERLAY_HIDE",app.onOverlayClosed);
		app.overlay.init();
	},

	bindEvents:function(){
		window.addEventListener("resize", app.resize);

		app.getVisisibilityEvent();
		document.addEventListener(app.visibilityChange, app.onVisibilityChange, false);
		// click for trailer,
		// mute sounds
		// instant ytvid for video
		// if element closed. destroy YT
		// resume sound?

		// trailer button
		document.getElementById("loc-trailer").addEventListener("click", app.showTrailer);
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

	showTrailer:function(event){
		event.preventDefault();
		document.getElementById("loc-youtubeTrailer").style.display = 'block';
		document.getElementById("loc-close-btn").addEventListener('click', app.hideTrailer);
		app.youtubeVideo = new YTVID('loc-yt-holder', data.trailerURL, 640, 360, data.trailerURL, app.onPlayerReady, app.onPlayerStateChange);
		app.youtubeVideo.add();
		// music should be muted.
		if(app.sound.playing){
			app.sound.pause();
		} else {
			return;
		}
	},

	onPlayerReady:function(){
		app.youtubeVideo.play();
	},

	onPlayerStateChange:function(){

	},

	hideTrailer:function(){
		//hide trailer screen
		document.getElementById("loc-youtubeTrailer").style.display = 'none';
		//stop video + mute
		app.youtubeVideo.restart();
		// restart music 
		if(!app.sound.playing){
			app.sound.play();
		} else {
			return;
		}
	},

	/*---------------------------------------------------
	  RENDER
	  --------------------------------------------------*/
	
	animate:function (){
		settings.fps.now = Date.now();
		settings.fps.delta = settings.fps.now - settings.fps.then;
		if (settings.fps.delta > settings.fps.interval) {
			if(settings.debug) app.stats.update();
			app.video.render();
			app.hotspots.render(app.video.video.currentTime);
			settings.fps.then = settings.fps.now - (settings.fps.delta % settings.fps.interval);
		}
		requestAnimationFrame(app.animate);
	},

	/*--------------------------------------------*/ 


}

window.onload = app.init;

Function.prototype.bind = function(scope) {
    var _function = this;

    return function() {
        return _function.apply(scope, arguments);
    };

};