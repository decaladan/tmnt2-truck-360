Overlay = function(data) {
	/*---------------------------------------------------
		VARIABLES
	--------------------------------------------------*/
	this.data = data;
	this.view = document.getElementById("overlay");
	this.dispatcher = new Dispatcher();

	this.title = document.getElementById("loc-title");
	this.subtitle = document.getElementById("loc-subtitle");
	this.copy = document.getElementById("loc-copy");
	this.content = document.getElementById("loc-share-content");
	this.close_button = document.getElementById("loc-close-button");

	this.facebook_btn = document.getElementById("loc-share-facebook");
	this.twitter_btn = document.getElementById("loc-share-twitter");
	this.tumblr_btn = document.getElementById("loc-share-tumblr");
	this.index = '';
};

Overlay.prototype = {
	constructor : Overlay,
	/*---------------------------------------------------
		INITIALIZER
	--------------------------------------------------*/

	init:function(){
		this.bindEvents();
	},

	/*---------------------------------------------------
		SUPPOSED PUBLIC METHODS
	--------------------------------------------------*/

	show:function(index){
		
		// handles copy inseration
		this.insertCopy(index);
		// save index for sharing functionality
		this.index = index;
		
		var tl = new TimelineMax();
			 tl
			
				//Set starting points
				.set('#overlay', {display: 'block', width: 1}, 'setup')
				.set('#loc-subtitle',{y:-20, alpha:0}, 'setup')
				.set('#loc-title',{y:-20, alpha:0}, 'setup')
				.set('#overlay__copy-divider', {scaleX:0}, 'setup')
				.set('#loc-copy', {y:-20, alpha:0}, 'setup')
				.set('.share-content', {scaleY:0, alpha:0}, 'setup')
				.set('.share-content__cover', {scaleY:1}, 'setup')
				.set('#loc-close-button', {scale:0, alpha:0}, 'setup')
				.set('#loc-share-facebook', {scale:0, alpha:0}, 'setup')
				.set('#loc-share-twitter', {scale:0, alpha:0}, 'setup')
				.set('#loc-share-tumblr', {scale:0, alpha:0}, 'setup')
				
				//Overlay Animations
				.to('#overlay', 1.0, {width:'100%', ease:Circ.easeInOut})
				.from('#overlay', 1.0, {height:0, ease:Circ.easeInOut})
				.set('#overlay', {clearProps:'height'})
				//Overlay COmpenent Animations
				.to('#loc-subtitle', 0.5, {y:0, alpha:1, ease:Circ.easeOut}, 'grp1')
				.to('#loc-title', 0.5, {y:0, alpha:1, ease:Circ.easeOut, delay:0.1}, 'grp1')
				.to('#overlay__copy-divider', 0.25, {scaleX:1, ease:Circ.easeOut, delay:0.2} , 'grp1')
				.to('#loc-copy', 0.5, {y:0, alpha:1, ease:Circ.easeOut, delay:0.4} , 'grp1')
				.to('.share-content', 0.5, {scaleY:1, alpha:1, ease:Circ.easeInOut, delay:0.25} , 'grp1')
				.to('.share-content__cover', 0.5, {scaleY:0, ease:Circ.easeInOut, delay:0.75} , 'grp1')
				.to('#loc-close-button', 0.5, {scale:1, alpha:1, ease:Circ.easeInOut, delay:1}, 'grp1')
				.to('#loc-share-facebook', 0.5, {scale:1, alpha:1, ease:Circ.easeInOut, delay:1.5}, 'grp1')
				.to('#loc-share-twitter', 0.5, {scale:1, alpha:1, ease:Circ.easeInOut, delay:1.7}, 'grp1')
				.to('#loc-share-tumblr', 0.5, {scale:1, alpha:1, ease:Circ.easeInOut, delay:1.9}, 'grp1')
				
		
	},

	insertCopy:function(index){


		// the title from data.js
		this.title.innerHTML = data.hotspots[index].title;
		// the subtitle from data.js
		this.subtitle.innerHTML = data.hotspots[index].subtitle;
		// the copy of the current hotspot
		this.copy.innerHTML = data.hotspots[index].copy;
		// check type of content
		console.log(data.hotspots[index].type);
		if(data.hotspots[index].type === 'photo'){
			// the image/gif/video to be shared
			this.content.innerHTML = '<img class="share-content__image" src="'+data.hotspots[index].content+'" alt="" />';
		}

		if (data.hotspots[index].type === 'video'){
			this.content.innerHTML = '<div class="share-content__video"><iframe style="border:none;" src="//www.youtube.com/embed/'+data.hotspots[index].content+'?&amp;autohide=1&amp;fs=1&amp;autoplay=0&amp;iv_load_policy=3&amp;rel=0&amp;modestbranding=1&amp;showinfo=0&amp;hd=1">';
		}
	},

	createYoutubeFrame:function(index){
		// create a youtube iframe to return;
		
		
		
/*
		this.youtubeIframe = document.createElement("iframe");
		this.youtubeIframe.setAttribute("src", "//www.youtube.com/embed/"+data.hotspots[index].content+"?enablejsapi=1&amp;autohide=1&amp;fs=1&amp;autoplay=0&amp;iv_load_policy=3&amp;rel=0&amp;modestbranding=1&amp;showinfo=0&amp;hd=1");
		this.youtubeIframe.style.border = "none";
		return this.youtubeIframe;
*/

	},

	/*--------------------------------------------------*/

	
	/*---------------------------------------------------
		EVENT HANDLERS
	--------------------------------------------------*/
	onOverlayClosed:function(event){
		

		var fin = function(){
			
/*
			$('#overlay, #loc-subtitle, #loc-title, #overlay__copy-divider, #loc-copy, .share-content, .share-content__cover, #loc-close-button, #loc-share-facebook, #loc-share-twitter, #loc-share-tumblr').attr('style', '');
			//subtitle
			
			
			
			this.hide();
*/			
			// hide the overlay
			

			this.subtitle.innerHTML = '';
			// title
			this.title.innerHTML = '';
			// copy
			this.copy.innerHTML = '';
			
			//Sharecontent
			this.content.innerHTML = '';
			
			
			this.hide();
			
		}.bind(this)

		
		var tl = new TimelineMax({onComplete:fin});
			
			tl
				.to('#loc-close-button', 0.5, {scale:0, alpha:0, ease:Circ.easeInOut})
				.to('#loc-share-tumblr', 0.5, {scale:0, alpha:0, ease:Circ.easeInOut}, 'grp1')
				.to('#loc-share-facebook', 0.5, {scale:0, alpha:0, ease:Circ.easeInOut}, 'grp1')
				.to('#loc-share-twitter', 0.5, {scale:0, alpha:0, ease:Circ.easeInOut}, 'grp1')
				
				.to('.share-content__cover', 0.5, {scaleY:1, ease:Circ.easeInOut})
				.to('.share-content', 0.5, {scaleY:0, alpha:0, ease:Circ.easeInOut})
				
				.to('#loc-title', 0.5, {y:-20, alpha:0, ease:Circ.easeOut}, 'grp2')
				.to('#loc-subtitle', 0.5, {y:-20, alpha:0, ease:Circ.easeOut}, 'grp2')
				.to('#overlay__copy-divider', 0.25, {width:0, ease:Circ.easeOut} , 'grp2')
				.to('#loc-copy', 0.5, {y:-20, alpha:0, ease:Circ.easeOut} , 'grp2')
				
				.to('#overlay', 0.5, {height:1, ease:Circ.easeInOut})
				.to('#overlay', 0.5, {width:1, ease:Circ.easeInOut})
				.set('#overlay', {clearProps:'all'})


		
		
	},

	/*---------------------------------------------------
		FUNCTIONS 
	--------------------------------------------------*/

	onShare:function(event){
		console.log(event.srcElement.id);
		var url;
		switch (event.srcElement.id) {
			case "loc-share-facebook":
				console.log('facebook share called');
				url = 'https://www.facebook.com/dialog/feed?&app_id='+data.socialSharing.fb_appid+'&redirect_uri='+data.socialSharing.social_sharingpath+'&description='+encodeURIComponent(data.hotspots[this.index].copy)+'&name='+encodeURIComponent(data.hotspots[this.index].title)+'&caption='+encodeURIComponent(data.socialSharing.social_caption)+'&picture='+data.socialSharing.social_image+'&display=popup';
				this.popupCenter(url, 'Share to Facebook', '550', '450');
			break;
			case "loc-share-twitter":
				console.log('twitter share called');
				url = 'https://twitter.com/share?url=' + encodeURIComponent(data.socialSharing.social_image) + '&text=' + data.hotspots[this.index].title + ' @' + data.socialSharing.twitter_at + '&hashtags=' + data.socialSharing.twitter_hashtag;
				this.popupCenter(url, 'share to twitter', '550', '300');
			break;
			case "loc-share-tumblr":
				console.log('tumblr share called');
				url = 'https://www.tumblr.com/widgets/share/tool?shareSource=legacy&canonicalUrl=&url='+encodeURIComponent(data.socialSharing.social_image)+'&posttype=photo'+'&title='+encodeURIComponent(data.hotspots[this.index].title)+'&content='+encodeURIComponent(data.socialSharing.social_image)+'&caption='+encodeURIComponent(data.hotspots[this.index].title)+'&clickthroughUrl='+encodeURIComponent(data.socialSharing.social_sharingpath)+'&tags='+data.socialSharing.twitter_hashtag;
				console.log(url);
				this.popupCenter(url, 'Share to Tumblr', '600', '540');
			break;
			default:
				// statements_def
			break;
		}
	},

	// center the popup
	popupCenter:function(url, title, w, h) {
		var dualScreenLeft = window.screenLeft !== undefined ? window.screenLeft : screen.left;
		var dualScreenTop = window.screenTop !== undefined ? window.screenTop : screen.top;

		var width = window.innerWidth ? window.innerWidth : document.documentElement.clientWidth ? document.documentElement.clientWidth : screen.width;
		var height = window.innerHeight ? window.innerHeight : document.documentElement.clientHeight ? document.documentElement.clientHeight : screen.height;

		var left = ((width / 2) - (w / 2)) + dualScreenLeft;
		var top = ((height / 2) - (h / 2)) + dualScreenTop;
		var newWindow = window.open(url, title, 'scrollbars=yes, width=' + w + ', height=' + h + ', top=' + top + ', left=' + left);

		// Puts focus on the newWindow
			if (window.focus) {
				newWindow.focus();
			}
	},

	bindEvents:function(){
		
		//Stop close button working during animation
		if (settings.olayAnimating === false ) {
			this.close_button.addEventListener("click", this.onOverlayClosed.bind(this));
		}
		// close overlay
		

		//onShare functions
		this.facebook_btn.addEventListener("click", this.onShare.bind(this));
		this.twitter_btn.addEventListener("click", this.onShare.bind(this));
		this.tumblr_btn.addEventListener("click", this.onShare.bind(this));
	},


	hide:function(){
		this.dispatcher.dispatch("OVERLAY_HIDE");
	}
};
