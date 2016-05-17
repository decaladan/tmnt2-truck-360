Overlay = function(data) {
	/*---------------------------------------------------
		VARIABLES
	--------------------------------------------------*/
	this.overlayVideo = "";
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

	show:function(index,section){
		console.log(index, section, "AAAAAAA")


		
		var finAni = function() {
			settings.olayAnimating = false;
		};
		
		settings.olayAnimating = true;
		// handles copy inseration
		this.insertCopy(index, section);
		// save index for sharing functionality
		this.index = index;
		
		var tl = new TimelineMax({onComplete:finAni});
			tl
				//Set starting points
				.set('#overlay', {display: 'block', width: 1}, 'setup')
				.set('#loc-subtitle',{y:-20, alpha:0}, 'setup')
				.set('#loc-title',{y:-20, alpha:0}, 'setup')
				.set('.overlay__copy-divider', {scaleX:0}, 'setup')
				.set('#loc-copy', {y:-20, alpha:0}, 'setup')
				.set('.share-content', {scaleY:0, alpha:0}, 'setup')
				.set('.share-content__cover', {scaleY:1}, 'setup')
				.set('#loc-close-button', {scale:0, alpha:0}, 'setup')
				.set('#loc-share-facebook', {scale:0, alpha:0}, 'setup')
				.set('#loc-share-twitter', {scale:0, alpha:0}, 'setup')
				.set('#loc-share-tumblr', {scale:0, alpha:0}, 'setup')
				
				//Overlay Animations
				.to('#overlay', 0.75, {width:'100%', ease:Circ.easeInOut})
				.from('#overlay', 0.75, {height:0, ease:Circ.easeInOut})
				.set('#overlay', {clearProps:'height'})
				//Overlay COmpenent Animations
				.to('#loc-subtitle', 0.5, {y:0, alpha:1, ease:Circ.easeOut}, 'grp1')
				.to('#loc-title', 0.5, {y:0, alpha:1, ease:Circ.easeOut, delay:0.25}, 'grp1')//0.75
				.to('.overlay__copy-divider', 0.25, {scaleX:1, ease:Circ.easeOut, delay:0.25} , 'grp1')//1.25
				.to('#loc-copy', 0.5, {y:0, alpha:1, ease:Circ.easeOut, delay:0.75} , 'grp1')
				.to('.share-content', 0.5, {scaleY:1, alpha:1, ease:Circ.easeInOut, delay:0.3} , 'grp1')
				.to('.share-content__cover', 0.5, {scaleY:0, ease:Circ.easeInOut, delay:0.75} , 'grp1')

				.to('#loc-close-button', 0.5, {scale:1, alpha:1, ease:Circ.easeInOut, delay:0.75}, 'grp1')
				.to('#loc-share-facebook', 0.5, {scale:1, alpha:1, ease:Circ.easeInOut, delay:1}, 'grp1')
				.to('#loc-share-twitter', 0.5, {scale:1, alpha:1, ease:Circ.easeInOut, delay:1.25}, 'grp1')
				.to('#loc-share-tumblr', 0.5, {scale:1, alpha:1, ease:Circ.easeInOut, delay:1.55}, 'grp1');

			$("#overlay").css("zIndex","999999");
			$("#overlay-Background").css("display","block");
	},

	insertCopy:function(index, section){
		var info;
		// switch what copy you grab depending on interior or exterior view
		if(section === 'interior'){
			info = data.interior_hotspots;
		} else {
			info = data.hotspots;
		}


		console.log(index, this.title.innerHTML,info[index].type);
		// the title from data.js
		this.title.innerHTML = info[index].title;
		if (	Detectizr.device.type == "mobile" ) {
			this.title.style.fontSize = info[index].title_fsize_mob;
		} else if (	Detectizr.device.type == "tablet" ) {
			this.title.style.fontSize = info[index].title_fsize_tab;
		} else {
			this.title.style.fontSize = info[index].title_fsize_desk;
		}
		
		// the subtitle from data.js
		this.subtitle.innerHTML = info[index].subtitle;
		this.subtitle.style.fontSize = info[index].subtitle_fsize;
		// the copy of the current hotspot
		this.copy.innerHTML = info[index].copy;
		if (	Detectizr.device.type == "mobile" ) {
			this.copy.style.fontSize = info[index].copy_fsize_mob;
		} else {
			this.copy.style.fontSize = info[index].copy_fsize_desk;
		}
		
		
		// check type of content
		if(info[index].type === 'photo'){
			// the image/gif/video to be shared
			this.content.innerHTML = '<img class="share-content__image" src="'+info[index].content+'" alt="" />';
		}

		if (info[index].type === 'video'){
			this.content.innerHTML = '<div class="share-content__video"><iframe src="//www.youtube.com/embed/'+info[index].content+'?&amp;autohide=1&amp;fs=1&amp;autoplay=0&amp;iv_load_policy=3&amp;rel=0&amp;modestbranding=1&amp;showinfo=0&amp;hd=1">';
		}

		if (info[index].type === 'video_custom'){
			if(this.overlayVideo) this.overlayVideo.destroy();
			this.overlayVideo = null
			this.overlayVideo = new Video5(info[index].content,settings.videoTypeOthers);
			this.overlayVideo.addStandardVideo(info[index].poster);
			this.content.innerHTML = "";
			var iDiv = document.createElement('div');
			iDiv.className = 'share-content__video';
			iDiv.appendChild(this.overlayVideo.video)
			this.content.appendChild(iDiv);

//			this.content.innerHTML = '<div class="share-content__video">';
		}
	},

	/*--------------------------------------------------*/

	
	/*---------------------------------------------------
		EVENT HANDLERS
	--------------------------------------------------*/
	onOverlayClosed:function(event){
		
		settings.olayAnimating = true;

		var finAni = function(){

			settings.olayAnimating = false;
			
			this.subtitle.innerHTML = '';
			// title
			this.title.innerHTML = '';
			// copy
			this.copy.innerHTML = '';
			
			//Sharecontent
			this.content.innerHTML = '';
			
			this.hide();
			
		}.bind(this);

		
		var tl = new TimelineMax({onComplete:finAni});
			
			tl
				.to('.overlay__inner', 0.5, {alpha:0, ease:Circ.easeInOut}, 'grp1')
				.to('#loc-close-button', 0.5, {alpha:0, ease:Circ.easeInOut}, 'grp1')
				.to('#overlay', 0.5, {alpha:'0', ease:Circ.easeInOut},'grp1')
				
				//RESET
				.set('#overlay', {clearProps:'all'})
				.set('.overlay__inner', {clearProps:'all'})
				.set('#loc-subtitle',{clearProps:'all'}, 'reset')
				.set('#loc-title',{clearProps:'all'}, 'reset')
				.set('.overlay__copy-divider', {clearProps:'all'}, 'reset')
				.set('#loc-copy', {clearProps:'all'}, 'reset')
				.set('.share-content', {clearProps:'all'}, 'reset')
				.set('#loc-close-button', {clearProps:'all'}, 'reset')
				.set('#loc-share-facebook', {clearProps:'all'}, 'reset')
				.set('#loc-share-twitter', {clearProps:'all'}, 'reset')
				.set('#loc-share-tumblr', {clearProps:'all'}, 'reset');

			$("#overlay").css("zIndex","230");
			$("#overlay-Background").css("display","none");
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
				url = 'https://www.facebook.com/dialog/feed?&app_id='+
				data.socialSharing.fb_appid+
				'&redirect_uri='+data.socialSharing.social_sharingpath+
				'&description='+encodeURIComponent(data.hotspots[this.index].copy)+
				'&name='+encodeURIComponent(data.hotspots[this.index].title)+
				'&caption='+encodeURIComponent(data.socialSharing.social_caption)+
				'&picture='+data.socialSharing.social_image+'&display=popup';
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

	onShareVideoFacebook:function(){
		var obj = {
            display: 'popup',
            method: 'share',
            description: data.hotspots[this.index].copy,
            name: data.socialSharing.hotspots[this.index].title,
            caption: data.socialSharing.social_caption,
            picture: data.socialSharing.social_image,
            // pass video path here
            href: data.socialSharing.video,
        };

        console.log(obj);
        function callback2(response) {
             if (response && !response.error_message) {
              console.log('Posting completed.',response);
            } else {
              console.log('Error while posting.', response);
            }
            // console.log("Post ID: " + response['post_id']);
        }

        // FB SDK needs to exist
        FB.ui(obj, callback2);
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
		

		//onShare fuddnctions
		this.facebook_btn.addEventListener("click", this.onShare.bind(this));
		this.twitter_btn.addEventListener("click", this.onShare.bind(this));
		this.tumblr_btn.addEventListener("click", this.onShare.bind(this));

	},


	hide:function(){
		this.dispatcher.dispatch("OVERLAY_HIDE");
	}
};
