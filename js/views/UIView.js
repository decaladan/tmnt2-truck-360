UIView = function() {
	this.dispatcher = new Dispatcher();
};

UIView.prototype = {
	constructor : UIView,

	/*--------------------------------------------------
		INITIALIZER
	--------------------------------------------------*/
	
	init:function(){
		this.initLocalisation();
		this.bindEvents();
	},

	/*--------------------------------------------------
		SUPPOSED PUBLIC METHODS
	--------------------------------------------------*/
	

	/*--------------------------------------------------
		EVENT HANDLERS
	--------------------------------------------------*/
	onHideTrailer:function(event){
		event.preventDefault();
		//hide trailer screen
		this.youtubeVideo.stop();

		var tl = new TimelineMax();
			tl.to('#loc-trailer-close-button', 0.5, {scale:0, alpha:0, ease:Circ.easeInOut}, 'grp1')
				.to('#loc-yt-vid', 0.75, {alpha:0}, 'grp1')
				.to('#loc-youtubeTrailer', 0.75, {height:1, ease:Circ.easeInOut})
				.to('#loc-youtubeTrailer', 0.75, {width:'0%', ease:Circ.easeInOut})
				.set('#loc-youtubeTrailer', {clearProps:'all'})
				.set('#loc-trailer-close-button', {clearProps:'all'})
				.set('#loc-yt-vid', {clearProps:'all'});
		this.dispatcher.dispatch("EVENT_HIDE_TRAILER");
		$("#loc-youtubeTrailer").css("zIndex","230");
		$("#overlay-Background").css("display","none");
	},

	onShowTrailer : function(event){
		event.preventDefault();
		this.dispatcher.dispatch("EVENT_SHOW_TRAILER")
		if(!this.youtubeVideo) this.initTrailer();
		var tl = new TimelineMax();
			tl.set('#loc-youtubeTrailer', {display:'block', width:'1px'}, 'setup')
			.set('#loc-yt-vid', {alpha:0}, 'setup')
			.to('#loc-youtubeTrailer', 0.75, {width:'100%', ease:Circ.easeInOut})
			.from('#loc-youtubeTrailer', 0.75, {height:0, ease:Circ.easeInOut})
			.set('#loc-youtubeTrailer', {clearProps:'height'})
			.to('#loc-yt-vid', 0.75, {alpha:1})
			.from('#loc-trailer-close-button', 0.5, {scale:0, alpha:0, ease:Circ.easeInOut});
		$("#loc-youtubeTrailer").css("zIndex","999999");
		$("#overlay-Background").css("display","block");
	},

	onPlayerReady:function(){
		this.youtubeVideo.play();
	},
	
	onPlayerStateChange : function(){

	},

	onMobileShareToggle : function(event){
	
	},
	
	onLegalsToggle : function(event){
		$('#legalsSlider').toggleClass('show');
	},
	
	onMobileMenu : function(event){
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
				.set('.nav--bottom-list', {display:'flex'})
				.set('.nav--bottom', {display:'block'})
				.set('.logo', {display:'block'})
				.set('#menuOverlay', {display:'block'})
				.from('#menuOverlay', 0.5, {alpha:0, ease:Circ.easeInOut})
				.from('#overlaybkg', 0.3, {width: 1, ease:Circ.easeInOut})
				.from('#overlaybkg', 0.3, {height: 1 ,ease:Circ.easeInOut})
				.from('.logo', 0.5, {alpha: 0, ease:Circ.easeInOut})
				.from('#mobileMenu', 0.5, {alpha: 0, ease:Circ.easeInOut})
				.from('.nav--bottom', 0.5, {alpha: 0, ease:Circ.easeInOut})

				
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
	
	onShowHelp : function(event){
		var tl = new TimelineMax();
		tl.set('#overlayHelp', {display:'block'})
		.from('#overlayHelp', 0.5, {alpha:0})
		.from('#helpText', 0.2, {alpha:0});
		$("#overlayHelp").css("zIndex","999999");
		$("#overlay-Background").css("display","block");
	},

	onHideHelp : function(event){
		var tl = new TimelineMax();
		tl	.to('#helpText', 0.2, {alpha:0})
		.to('#overlayHelp', 0.5, {alpha:0})
		.set('#helpText', {clearProps:'all'})
		.set('#overlayHelp', {clearProps:'all'});
		$("#overlayHelp").css("zIndex","230");
		$("#overlay-Background").css("display","none");
	},


	/*--------------------------------------------------*/

	/*---------------------------------------------------
		FUNCTIONS 
	----------------------------------------------------*/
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

	initTrailer : function(){
		this.youtubeVideo = new YTVID('loc-yt-vid', data.trailerURL, 640, 360, data.trailerURL, this.onPlayerReady.bind(this), this.onPlayerStateChange.bind(this));
		this.youtubeVideo.add();
		document.getElementById("loc-trailer-close-button").addEventListener('click', this.onHideTrailer.bind(this));
	},

	bindEvents : function(){
		document.getElementById("loc-trailer").addEventListener("click", this.onShowTrailer.bind(this));
		//document.getElementById('socialToggle').addEventListener("click", this.onMobileShareToggle.bind(this));
		document.getElementById('loc-legal').addEventListener("click", this.onLegalsToggle.bind(this));
		document.getElementById('legalsClose').addEventListener("click", this.onLegalsToggle.bind(this));
		document.getElementById('menuToggle').addEventListener("click", this.onMobileMenu.bind(this));
		document.getElementById('help-btn').addEventListener("click", this.onShowHelp.bind(this));
		document.getElementById('help-close-button').addEventListener("click", this.onHideHelp.bind(this));
	},
	/*--------------------------------------------------*/
};

