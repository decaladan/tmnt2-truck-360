var app ={

	/*DOM ELEMENTS */
	container : document.getElementById("container"),
	wrapper : document.getElementById('wrapper'),
	

	/*---------------------------------------------------
		INITIALIZER
	--------------------------------------------------*/
	init:function(){
		app.trailerBtn = document.getElementById("loc-trailer");
		FastClick.attach(document.body);
		app.initPreload();
		app.initLocalisation();
		app.intiStats();
	},

	initLocalisation: function(){
		// tap to start
		document.getElementById('tabToStart').innerHTML = (data.ui.tap_to_start);
		document.getElementById('tabToStart').style.fontSize = (data.ui.tap_to_start_fsize);

		//key art
		document.getElementById('loc-keyart').src = data.nav.keyart;
		document.getElementById('loc-release').innerHTML = data.nav.release_date.text;
		document.getElementById('loc-release').style.fontSize = data.nav.release_date.fsize;

		// trailer button
		if(data.nav.trailer.show){
			document.getElementById('loc-trailer').innerHTML = ('<span>'+data.nav.trailer.text+'</span>');
			document.getElementById('loc-trailer').style.fontsize = data.nav.trailer.fsize;
		} else {
			document.getElementById('loc-trailer').style.display = 'none';
		}
		
		// book tickets 
		if(data.nav.book_tickets.show){
			document.getElementById('loc-book_tickets').innerHTML = ('<span>'+data.nav.book_tickets.text+'</span>');
			document.getElementById('loc-book_tickets').href = (data.nav.book_tickets.url);
			document.getElementById('loc-book_tickets').style.fontSize = data.nav.book_tickets.fsize;
		} else {
			document.getElementById('loc-book_tickets').style.display = 'none';
		}
		
		//Social Menu 
			
			for ( i=0; i < data.nav.social_links.length; i++) {
				if (data.nav.social_links[i].link_show) {
					document.getElementById('shareMenuShelf').innerHTML += '<li class="share-menu__link"><a href="'+data.nav.social_links[i].link_url+'" target="_blank"><i class="'+data.nav.social_links[i].link_icon+'"></i></a></li>';
				}
			}
		
		// legal button
		if(data.footer.legals.show){
			document.getElementById('loc-legal').innerHTML = '<span>'+data.footer.legals.text+'</span>';
			document.getElementById('loc-legal').style.fontSize = data.footer.legals.fsize;
		} else {
			document.getElementById('loc-legal').style.display = 'none';
		}

		// international release dates:
		document.getElementById('loc-release_dates').href = data.footer.loc_intl_release_dates_url;
		
		for (i = 0; i < data.footer.legal_links.length; i++) {
			
			
			
			if (data.footer.legal_links[i].link_show) {
				document.getElementById('loc-legal-menu').innerHTML += '<li><a href="'+data.footer.legal_links[i].link_url+'" target="_blank" style="font-size:'+data.footer.legal_links[i].fsize+';" >'+data.footer.legal_links[i].link_text+'</a></li>';
			}
		}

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
		// app.initSound();
		app.initVideo();
		app.initHotSpots();
		app.initOverlay();
		app.onResize();
		app.bindEvents();
	},
	
	onResize:function(event){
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
	
	onShowTrailer : function(event){
		event.preventDefault();

		if(!app.youtubeVideo) app.initTrailer();
		
		var tl = new TimelineMax();
			tl
				.set('#loc-youtubeTrailer', {display:'block', width:'1px'}, 'setup')
				.set('#loc-yt-vid', {alpha:0}, 'setup')
				
				.to('#loc-youtubeTrailer', 0.75, {width:'100%', ease:Circ.easeInOut})
				.from('#loc-youtubeTrailer', 0.75, {height:0, ease:Circ.easeInOut})
				.to('#loc-yt-vid', 0.75, {alpha:1});
		app.soundManager.muteAll();
	},

	onHideTrailer:function(event){
		event.preventDefault();
		//hide trailer screen
		app.youtubeVideo.stop();
		var tl = new TimelineMax();
			tl
				
				.to('#loc-yt-vid', 0.75, {alpha:0})
				
				.to('#loc-youtubeTrailer', 0.75, {height:1, ease:Circ.easeInOut})
				.to('#loc-youtubeTrailer', 0.75, {width:'0%', ease:Circ.easeInOut})
				.set('#loc-youtubeTrailer', {clearProps:'all'})
				.to('#loc-yt-vid', {clearProps:'all'});
				
				
		//stop video + mute
		
		app.soundManager.unMute();
		
	},

	onPlayerReady:function(){
		app.youtubeVideo.play();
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
		console.log(app.hotspots.videoData);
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
		app.youtubeVideo = new YTVID('loc-yt-vid', data.trailerURL, 640, 360, data.trailerURL, app.onPlayerReady, app.onPlayerStateChange);
		app.youtubeVideo.add();
		 document.getElementById("loc-trailer-close-button").addEventListener('click', app.onHideTrailer);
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
		window.addEventListener("resize", app.resize);
		
		app.getVisisibilityEvent();
		document.addEventListener(app.visibilityChange, app.onVisibilityChange, false);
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

};

window.onload = app.init;

Function.prototype.bind = function(scope) {
	var _function = this;

	return function() {
		return _function.apply(scope, arguments);
	};

};