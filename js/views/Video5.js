Video5 = function(src,type) {
	/*---------------------------------------------------
		VARIABLES
	--------------------------------------------------*/
	this.video ="";
	this.src = src;
	this.type = type;
	this.autoPlay  = false;
	this.loop = false;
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
		this.video.onloadeddata = this.onVideoReady.bind(this);
		this.video.onended = this.onVideoEnded.bind(this);
		this.video.appendChild(this.addSource(this.src,this.type));
		this.videoHack();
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
		this.video.load();
		if(Detectizr.device.type != "desktop"){
			this.video.play();
			this.video.pause();
			if(Detectizr.device.model == "iphone"){
				this.video.currentTime = 0;
			}else{
				TweenMax.delayedCall(0.3,function(){
					this.video.currentTime = 0;
					this.video.pause();}.bind(this)
				);
			}
		}
	},

	
};


