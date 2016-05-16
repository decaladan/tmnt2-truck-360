THREE.noVideoTextureSupport = true;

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

// Place any jQuery/helper plugins in here.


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
		app.initLocalisation();
		// add stats if debug is true in settings.js
		app.intiStats();

		//app.initVideoTags();
	},

	initLocalisation: function(){
		//metatags
		
		document.title = data.page_title;
		$('meta[name=description]').attr('content', data.page_description);
		$('meta[name=keywords]').attr('content', data.page_keywords);
		
		for (i = 0; i < data.metatags.length; i++) {
			if (data.metatags[i].meta_show) {
				document.getElementsByTagName('head')[0].innerHTML += '<meta '+data.metatags[i].meta_type+'="'+data.metatags[i].meta_name+'" content="'+data.metatags[i].meta_content+'">';
			}
		}
		// tap to start
		document.getElementById('tabToStart').innerHTML = (data.ui.tap_to_start);
		document.getElementById('tabToStart').style.fontSize = (data.ui.tap_to_start_fsize);
		
		//Orientation Lock
		document.getElementById('loc-orientation-lock').innerHTML = (data.ui.orientation_lock);
		document.getElementById('loc-orientation-art').src = data.nav.keyart;
		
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
				document.getElementById('shareMenuShelf').innerHTML += '<li class="share-menu__link sq"><a href="'+data.nav.social_links[i].link_url+'" target="_blank"><i class="'+data.nav.social_links[i].link_icon+'"></i></a></li>';
			}
		}
		
		// legal button
		document.getElementById('loc-legal-flags').src = data.footer.legal_flags_src;
		document.getElementById('loc-legal-credits').src = data.footer.legal_credits_src;
		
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
		
		//Help panel
		document.getElementById('loc-help-subtitle').innerHTML = data.help.subtitle;
		document.getElementById('loc-help-subtitle').style.fontSize = data.help.subtitle_fsize;
		document.getElementById('loc-help-title').innerHTML = data.help.title;
		document.getElementById('loc-help-title').style.fontSize = data.help.title_fsize;
		document.getElementById('loc-help-copy').innerHTML = data.help.copy;
		document.getElementById('loc-help-copy').style.fontSize = data.help.copy_fsize;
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
	
	initVideoTexture : function(){

		app.video360 = new Video5("",settings.videoType);

		app.video.init();
		//document.body.appendChild(app.video.video)
		
	},

	initPreload:function(){
		// edit the manifest depending on devices
		app.editManifest();
		// start Assetmanager
		app.preloader = new AssetManager( settings.manifest);
		// wait for preloader to finish loading all assets
		app.preloader.dispatcher.addEventlistener("COMPLETE_EVENT",app.onAssetsReady);
		// show the preloader
		app.preloader.view = true;
		// init the preloader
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
				TweenMax.from($(".logo"),0.5,{opacity:0,delay:3})
			} 
		}
	
	},
	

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
		event.preventDefault();

		if(!app.youtubeVideo) app.initTrailer();
		
		var tl = new TimelineMax();
			tl.set('#loc-youtubeTrailer', {display:'block', width:'1px'}, 'setup')
				.set('#loc-yt-vid', {alpha:0}, 'setup')
				.to('#loc-youtubeTrailer', 0.75, {width:'100%', ease:Circ.easeInOut})
				.from('#loc-youtubeTrailer', 0.75, {height:0, ease:Circ.easeInOut})
				.set('#loc-youtubeTrailer', {clearProps:'height'})
				.to('#loc-yt-vid', 0.75, {alpha:1})
				.from('#loc-trailer-close-button', 0.5, {scale:0, alpha:0, ease:Circ.easeInOut});

		app.sound.forceMute();
		app.soundManager.muteAll();
	},

	onHideTrailer:function(event){
		event.preventDefault();
		//hide trailer screen
		app.youtubeVideo.stop();

		var tl = new TimelineMax();
			tl.to('#loc-trailer-close-button', 0.5, {scale:0, alpha:0, ease:Circ.easeInOut}, 'grp1')
				.to('#loc-yt-vid', 0.75, {alpha:0}, 'grp1')
				.to('#loc-youtubeTrailer', 0.75, {height:1, ease:Circ.easeInOut})
				.to('#loc-youtubeTrailer', 0.75, {width:'0%', ease:Circ.easeInOut})
				.set('#loc-youtubeTrailer', {clearProps:'all'})
				.set('#loc-trailer-close-button', {clearProps:'all'})
				.set('#loc-yt-vid', {clearProps:'all'});

		app.sound.unForceMute();
		app.soundManager.unMute();
		
	},
	
	onPlayerReady:function(){
		app.youtubeVideo.play();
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
	},

	onLegalsToggle:function() {
		$('#legalsSlider').toggleClass('show');
	},
	
	onMobileMenu:function() {
	
		//alert(settings.menuMobileOpen);
		
		//Prevent animation retriggering until complete
		aniFin = function() {
			$('#menuToggle a').toggleClass('active');
			$('#menuToggle i').toggleClass('icon-cross','icon-menu' );
			settings.menuMobileAnimating = false;
		};
		
		var tl;

		if( !settings.menuMobileOpen && !settings.menuMobileAnimating) {
		//	app.hideShowUIMobile("block");
			settings.menuMobileAnimating = true;
			tl = new TimelineMax({onComplete:aniFin});
			tl
				.set('.nav--bottom', {display:'block'})
				.set('.logo', {display:'block'})
				.set('#menuOverlay', {display:'block'})
				.from('#menuOverlay', 0.5, {alpha:0, ease:Circ.easeInOut})
				.from('#overlaybkg', 0.3, {width: 1, ease:Circ.easeInOut})
				.from('#overlaybkg', 0.3, {height: 1 ,ease:Circ.easeInOut})
				.from('.logo', 0.5, {alpha: 0, ease:Circ.easeInOut})
				.from('#mobileMenu', 0.5, {alpha: 0, ease:Circ.easeInOut})
				.from('.nav--bottom', 0.5, {alpha: 0, ease:Circ.easeInOut});
				
			settings.menuMobileOpen = true;
			
			//alert(settings.menuMobileOpen);
			
		} else if (settings.menuMobileOpen && !settings.menuMobileAnimating){
			
			settings.menuMobileAnimating = true;
			tl = new TimelineMax({onComplete:aniFin});
			tl
				
				.to('.logo', 0.2, {alpha: 0, ease:Circ.easeInOut})
				.to('#mobileMenu', 0.5, {alpha: 0, ease:Circ.easeInOut})
				.to('.nav--bottom', 0.2, {alpha: 0, ease:Circ.easeInOut})
				.to('#overlaybkg', 0.3, {height: 1 ,ease:Circ.easeInOut})
				.to('#overlaybkg', 0.3, {width: 1, ease:Circ.easeInOut})
				.to('#menuOverlay', 0.5, {alpha:0, ease:Circ.easeInOut})
				.set('#menuOverlay', {clearProps:'all'})
				.set('#mobileMenu', {clearProps:'all'})
				.set('#overlaybkg', {clearProps:'all'})
				.set('.logo', {alpha:1})
				.set('.logo', {display:'none'})
				.set('.nav--bottom', {alpha:1})
				.set('.nav--bottom', {display:'none'});
				

			settings.menuMobileOpen = false;
			//alert(settings.menuMobileOpen);
		}
		
	},
	/*--------------------------------------------*/
	
	/*---------------------------------------------------
	FUNCTIONS
	--------------------------------------------------*/

	/*--------------------------------------------------*/
	editManifest : function() {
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
		settings.manifest.manifest[1].src += size + ".mp4";
		if((Detectizr.browser.name === "edge") || (Detectizr.browser.name === "ie")) THREE.noVideoTextureSupport = true;

	},
	
	initTruck : function(){
		console.log("init truck");
		app.truck = new Truck(settings.videoData,app.container);
		app.truck.src = app.preloader.getAsset("video360").src;
		app.truck.type = settings.manifest.manifest[0].type;

		app.truck.dispatcher.addEventlistener("VIDEO_READY",app.onVideoReady);
		app.truck.dispatcher.addEventlistener("ANIMATION_COMPLETE",app.onExteriorAnimationDone);

		app.truck.init();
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
		// app.hotspots.dispatcher.addEventlistener("HOTSPOT_NAV_CLICK",app.onHotSpotNavClicked);

		app.hotspots.videoData = app.truck.getVideoData();

		app.hotspots.data.hotspots.forEach( function(element){
			element.img = app.preloader.getAsset(element.manifestId);
		});
		
		app.hotspots.hide();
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
	
	showHelp:function(){
		var tl = new TimelineMax();
			tl.set('#overlayHelp', {display:'block'})
				.from('#overlayHelp', 0.5, {alpha:0})
				.from('#helpText', 0.2, {alpha:0});
	},
	hideHelp:function(){
		var tl = new TimelineMax();
			tl	.to('#helpText', 0.2, {alpha:0})
				.to('#overlayHelp', 0.5, {alpha:0})
				.set('#helpText', {clearProps:'all'})
				.set('#overlayHelp', {clearProps:'all'});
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
		
		app.trailerBtn.addEventListener("click", app.onShowTrailer);
		$('#socialToggle').click(app.mobileShareToggle);
		$('#loc-legal').click(app.onLegalsToggle);
		$('#legalsClose').click(app.onLegalsToggle);
		$('#menuToggle a').click(app.onMobileMenu);
		$('#help-btn').click(app.showHelp);
		$('#help-close-button').click(app.hideHelp);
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
					app.hotspots.render(app.truck.video.currentTime);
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