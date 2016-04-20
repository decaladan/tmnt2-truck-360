var app ={

	/*DOM ELEMENTS */
	container: document.getElementById("container"),

	/*---------------------------------------------------
	  INITIALIZER
	  --------------------------------------------------*/
	init:function(){
		FastClick.attach(document.body);
		app.initLocalisation();
		app.intiStats();
		app.initPreload();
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
		} else {
			document.getElementById('loc-book_tickets').style.display = 'none';
		}

		// legal button
		if(data.footer.show_legal_button){
			document.getElementById('loc-legal').innerHTML = (data.footer.legal);
		} else {
			document.getElementById('loc-legal').style.display = 'none';
		}

		// international release dates:
		document.getElementById('loc-release_dates').href = data.footer.loc_intl_release_dates_url;

	},
	
	intiStats:function(){
		if(settings.debug){
			app.stats = new Stats();
			app.stats.setMode( 0 ); 

			app.stats.domElement.style.position = 'fixed';
			app.stats.domElement.style.left = '0px';
			app.stats.domElement.style.top = '100px';

			document.body.appendChild( app.stats.domElement );
		}
	},

	initPreload:function(){
		app.preloader = new AssetManager( settings.manifest);
		app.preloader.view = true;
		app.preloader.dispatcher.addEventlistener("COMPLETE_EVENT",app.onAssetsReady);
		app.preloader.init();
	},
	
	/* --------------------------------------------------*/



	/*---------------------------------------------------
	  EVENT HANDLERS
	  --------------------------------------------------*/
	onAssetsReady:function(event){
		app.initSound();
		app.initVideo();
		app.initHotSpots();
		app.initOverlay();
		app.resize();
		app.bindEvents();
		
	},

	initSound:function(){
		app.sound = new SoundPlayer();
		app.sound.init();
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
		app.video.playTo(time)

	},

	/*--------------------------------------------*/  

	
	/*---------------------------------------------------
	  FUNCTIONS
	  --------------------------------------------------*/    

	/*--------------------------------------------------*/ 
	initVideo:function(){
		app.video = new Video(settings.videoData,app.container);
		app.video.mp4Src = app.preloader.getAsset("videoMp4").src;
	    app.video.webmSrc = app.preloader.getAsset("videoWebm").src;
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
	
	mobileShareToggle:function() {
		$('#shareMenuShelf').toggleClass('show');
	},
	
	legalsToggle:function() {
		$('#legalsSlider').toggleClass('show');
	},
	
	bindEvents:function(){
		window.addEventListener("resize", app.resize);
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

window.onload=app.init;

Function.prototype.bind = function(scope) {
    var _function = this;

    return function() {
        return _function.apply(scope, arguments);
    };

};