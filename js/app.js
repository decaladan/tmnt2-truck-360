var app ={

	/*DOM ELEMENTS */
	container : document.getElementById("container"),
	wrapper : document.getElementById('wrapper'),
	state : 0,

	/*---------------------------------------------------
	  INITIALIZER
	  --------------------------------------------------*/
	init:function(){
		app.trailerBtn  = document.getElementById("loc-trailer");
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
		document.getElementById('loc-release').innerHTML = data.nav.release_date;

		// trailer button
		if(data.nav.show_trailer_button){
			document.getElementById('loc-trailer').innerHTML = (data.nav.trailer);
		} else {
			document.getElementById('loc-trailer').style.display = 'none';
		}
		
		// book tickets 
		if(data.nav.show_book_ticket_button){
			document.getElementById('loc-book_tickets').innerHTML = (data.nav.book_tickets);
			document.getElementById('loc-book_tickets').href = (data.nav.book_tickets_url);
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
			if(document.getElementById("loc-youtubeTrailer").style.display === 'block') app.youtubeVideo.pause();
		}else{
			if(document.getElementById("loc-youtubeTrailer").style.display === 'block'){
				app.youtubeVideo.pause();
			}else{
				app.soundManager.unMute();
			}
		}
	},

	onAssetsReady:function(event){
		app.initSoundManager();
		app.initSound();
		app.initTruck();
		app.initInterior();
		app.initHotSpots();
		app.initOverlay();
		app.bindEvents();
	},
	
	onResize:function(event){
		app.truck.resize();
		app.hotspots.videoData = app.truck.getVideoData();
	},

	onHotSpotClicked:function(event,index){
	
		if(index!=8){
			app.truck.unBindEvents();
			app.overlay.show(index);
		}else{
			app.state = 1;
			app.truck.hide();
			app.hotspots.hide();
			app.interior.show();
			app.interior.intro();
		}

	}, 

	onOverlayClosed:function(event){
		app.truck.bindEvents();
	},

	onVideoReady:function(event){

		//app.hotspots.hide();
	//	app.truck.hide();
		app.animate();
		app.onResize();
	},

	onHotSpotNavClicked:function(event,time){
		if(!app.truck.animatingTo){
			app.truck.playTo(time);
		}
	},
	
	onShowTrailer : function(event){
		event.preventDefault();

		if(!app.youtubeVideo) app.initTrailer();
		document.getElementById("loc-youtubeTrailer").style.display = 'block';
		app.soundManager.muteAll();
	},

	onHideTrailer:function(event){
		event.preventDefault();
		//hide trailer screen
		document.getElementById("loc-youtubeTrailer").style.display = 'none';
		//stop video + mute
		app.youtubeVideo.restart();
		app.soundManager.unMute();
		
	},

	onPlayerReady:function(){
		app.youtubeVideo.play();
	},
	
	onExitInterior : function(){
		app.hotspots.show();
		app.truck.show();
		app.state = 0;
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

	initTruck : function(){
		app.truck = new Truck(settings.videoData,app.container);
		app.truck.src = app.preloader.getAsset("video360").src;
		app.truck.type = settings.manifest.manifest[0].type;
	    app.truck.dispatcher.addEventlistener("VIDEO_READY",app.onVideoReady);
		app.truck.init();
	},
	
	initInterior : function(){
		app.interior = new Interior(app.container);
		app.interior.src  =  app.preloader.getAsset("interior").src;
		app.interior.dispatcher.addEventlistener("OUTRO_COMPLETE",app.onExitInterior);
		app.interior.init();
	},

	initHotSpots:function(){
		app.hotspots = new Hotspots(settings.hotspotData,app.container);
		app.hotspots.dispatcher.addEventlistener("HOTSPOT_CLICK",app.onHotSpotClicked);
		app.hotspots.dispatcher.addEventlistener("HOTSPOT_NAV_CLICK",app.onHotSpotNavClicked);

		app.hotspots.videoData = app.truck.getVideoData();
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
	
	initTrailer : function(){
		app.youtubeVideo = new YTVID('loc-yt-holder', data.trailerURL, 640, 360, data.trailerURL, app.onPlayerReady, app.onPlayerStateChange);
		app.youtubeVideo.add();
		document.getElementById("loc-close-btn").addEventListener('click', app.onHideTrailer);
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
	
	mobileShareToggle:function() {
		$('#shareMenuShelf').toggleClass('show');
	},
	
	legalsToggle:function() {
		$('#legalsSlider').toggleClass('show');
	},
	
	bindEvents:function(){
		///window.addEventListener("resize", app.resize);
		
		app.getVisisibilityEvent();
		document.addEventListener(app.visibilityChange, app.onVisibilityChange, false);
		window.addEventListener('resize', app.onResize, false);
		// click for trailer,
		// mute sounds
		// instant ytvid for video
		// if element closed. destroy YT
		// resume sound?

		// trailer button
		app.trailerBtn.addEventListener("click", app.onShowTrailer);
		
		$('#socialToggle').click(function(){
			app.mobileShareToggle();
		});
		$('#loc-legal').click(function(){
			app.legalsToggle();
		});
		$('#legalsClose').click(function(){
			app.legalsToggle();
		});
	},

	showInterior : function(){
		app.state = "interior";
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
					app.hotspots.render(app.truck.video.currentTime);
				}else{
					app.interior.render();
				}
				
			
			settings.fps.then = settings.fps.now - (settings.fps.delta % settings.fps.interval);
		}
		requestAnimationFrame(app.animate);
	},

	/*--------------------------------------------*/ 

};

window.onload = app.init;

Function.prototype.bind = function(scope) {
    var _function = this;

    return function() {
        return _function.apply(scope, arguments);
    };

};