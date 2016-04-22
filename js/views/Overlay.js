Overlay = function(data) {
	/*---------------------------------------------------
		VARIABLES
	--------------------------------------------------*/
	this.data = data;
<<<<<<< HEAD
  	this.view = document.getElementById("overlay");
  	this.dispatcher = new Dispatcher();
  	this.closer = document.getElementById("loc-close-button")
=======
	this.view = document.getElementById("overlay");
	this.dispatcher = new Dispatcher();

	this.title = document.getElementById("loc-title");
	this.copy = document.getElementById("loc-copy");
	this.content = document.getElementById("loc-share-content");
	this.close_button = document.getElementById("loc-close-button");

	this.facebook_btn = document.getElementById("loc-share-facebook");
	this.twitter_btn = document.getElementById("loc-share-twitter");
	this.tumblr_btn = document.getElementById("loc-share-tumblr");
	this.index = '';
>>>>>>> 6b632eeb719b9909f0d37f2beff346951665d94f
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
		this.view.style.display = "block";
		// handles copy inseration
		this.insertCopy(index);
		// save index for sharing functionality
		this.index = index;
	},

	insertCopy:function(index){
<<<<<<< HEAD
		this.view.getElementsByTagName("H4")[0].innerHTML = data.hotspots[index].subtitle;
		this.view.getElementsByTagName("H1")[0].innerHTML = data.hotspots[index].title;
		this.view.getElementsByTagName("P")[0].innerHTML = data.hotspots[index].copy;
=======

		// the title from data.js
		this.title.innerHTML = data.hotspots[index].title;
		// the copy of the current hotspot
		this.copy.innerHTML = data.hotspots[index].copy;
		// check type of content
		console.log(data.hotspots[index].type);
		if(data.hotspots[index].type === 'photo'){
			// the image/gif/video to be shared
			this.content.getElementsByTagName('img')[0].src = data.hotspots[index].content;
		}

		if (data.hotspots[index].type === 'video'){
			this.content.querySelector('#loc-hotspot-video').appendChild(this.createYoutubeFrame(index));
		}
	},

	createYoutubeFrame:function(index){
		// create a youtube iframe to return;
		this.youtubeIframe = document.createElement("iframe");
		this.youtubeIframe.setAttribute("src", "//www.youtube.com/embed/"+data.hotspots[index].content+"?enablejsapi=1&amp;autohide=1&amp;fs=1&amp;autoplay=0&amp;iv_load_policy=3&amp;rel=0&amp;modestbranding=1&amp;showinfo=0&amp;hd=1");
		this.youtubeIframe.style.border = "none";
		return this.youtubeIframe;
>>>>>>> 6b632eeb719b9909f0d37f2beff346951665d94f
	},

	/*--------------------------------------------------*/

	
	/*---------------------------------------------------
		EVENT HANDLERS
	--------------------------------------------------*/
	onOverlayClosed:function(event){
		//subtitle

		// title
		this.title.innerHTML = '';
		// copy
		this.copy.innerHTML = '';

		// clear photos
		if(data.hotspots[this.index].type === 'photo'){
			this.content.getElementsByTagName('img')[0].src = '';
		}

		// clear iframe
		if (data.hotspots[this.index].type === 'video'){
			this.content.querySelector('#loc-hotspot-video').innerHTML = '';
		}

		// hide the overlay
		this.hide();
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
<<<<<<< HEAD
    	this.closer.addEventListener("click",this.onOverlayClosed.bind(this));
    },
=======
		// close overlay
		this.close_button.addEventListener("click", this.onOverlayClosed.bind(this));

		//onShare functions
		this.facebook_btn.addEventListener("click", this.onShare.bind(this));
		this.twitter_btn.addEventListener("click", this.onShare.bind(this));
		this.tumblr_btn.addEventListener("click", this.onShare.bind(this));
	},
>>>>>>> 6b632eeb719b9909f0d37f2beff346951665d94f

	hide:function(){
		this.view.style.display = "none";
		this.dispatcher.dispatch("OVERLAY_HIDE");
	}
};
