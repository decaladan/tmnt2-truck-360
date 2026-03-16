Video5 = function(src,type) {
	/*---------------------------------------------------
		VARIABLES
	--------------------------------------------------*/
	this.video ="";
	this.hack = true;
	this.src = src;
	this.type = type;
	this.autoPlay  = false;
	this.loop = false;
	this.load = true;
	this.dispatcher = new Dispatcher();

};

Video5.prototype = {

	constructor : Video5,

	/*---------------------------------------------------
		INITIALIZER
	--------------------------------------------------*/

	init:function(){
		this.addVideo();
	},

	/*---------------------------------------------------
		SUPPOSED PUBLIC METHODS*/

	destroy : function(){
		this.video.pause();
		this.video.src =""; // empty source
		this.video.load();
		this.video = null;
	},
	
	swapSrc : function(src){
		console.log(src)
		this.video.src = src;
		console.log(this.video.src)
		this.video.load();
		this.videoHack();
	},

	/*---------------------------------------------------
		EVENT HANDLERS
	--------------------------------------------------*/

	onVideoReady:function(){
		this.dispatcher.dispatch("VIDEO_READY");
	},

	onVideoEnded : function(){
		this.dispatcher.dispatch("VIDEO_END");
	},
	/*---------------------------------------------------
		FUNCTIONS
	--------------------------------------------------*/

	addVideo:function(){
		this.video = document.createElement("video");
		this.video.preload = true;
		this.video.muted = true;
		this.video.setAttribute('playsinline', '');
		this.video.setAttribute('webkit-playsinline', '');
		this.video.crossOrigin = 'anonymous';
		this.video.onloadeddata = this.onVideoReady.bind(this);
		this.video.onended = this.onVideoEnded.bind(this);
		this.video.appendChild(this.addSource(this.src,this.type));
		this.video.load();
		if(this.hack) this.videoHack();
		this.video.autoplay = this.autoPlay;
		this.video.loop = this.loop;
	},
	
	addStandardVideo : function(poster){
		this.video = document.createElement("video");
		if(poster) this.video.poster = poster
		if(Detectizr.device.type == "desktop"){
			 this.video.autoplay = true;
		}else{
			this.video.loop = true;
			this.video.controls = true;
		}
		this.video.appendChild(this.addSource(this.src,this.type));
	},

	addSource:function(src,type){
		var source = document.createElement("source");
		source.type = type;
		source.src = src;
		return source;
	},
	
	videoHack:function(){
		if(Detectizr.device.type != "desktop"){
			var p = this.video.play();
			if (p !== undefined) {
				p.catch(function(e){ console.log('autoplay prevented, waiting for interaction'); });
			}
			if(Detectizr.device.model == "iphone"){
				this.video.pause();
				this.video.currentTime = 0;
			}else{
				TweenMax.delayedCall(1,function(){
				this.video.pause();
				this.video.currentTime = 0.3;
				}.bind(this));

			}
		}
	},

	
};


