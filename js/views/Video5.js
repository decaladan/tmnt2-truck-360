Video5 = function(src,type) {
	/*---------------------------------------------------
		VARIABLES
	--------------------------------------------------*/
	this.video ="";
	this.src = src;
	this.type = type;
	this.autoPlay = false;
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
		SUPPOSED PUBLIC METHODS


	/*---------------------------------------------------
		EVENT HANDLERS
	--------------------------------------------------*/

	onVideoReady:function(){
		if(this.autoPlay) this.video.play();
		this.dispatcher.dispatch("VIDEO_READY",this);
	},
	
	onVideoEnd : function(){
		this.dispatcher.dispatch("VIDEO_END");
	},

	/*---------------------------------------------------
		FUNCTIONS
	--------------------------------------------------*/
	addVideo:function(){
		this.video = document.createElement("video");
		this.video.preload = true;
		this.video.loop = this.loop;
		this.video.onloadeddata = this.onVideoReady.bind(this);
		this.video.onended  = this.onVideoEnd.bind(this);
		this.video.load();
		this.video.appendChild(this.addSource(this.src,this.type));
		
		this.videoHack();
	},

	addSource:function(src,type){
		var source = document.createElement("source");
		source.type = type;
		source.src = src;
		return source;
	},
	
	videoHack:function(){
		if(Detectizr.device.type != "desktop"){
			this.video.load();
			this.video.play();
			this.video.pause();
			if(Detectizr.device.model == "iphone"){
				this.video.pause();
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

