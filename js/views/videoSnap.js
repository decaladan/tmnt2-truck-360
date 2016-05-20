videoSnap = function(src,duration,snapSpeed,videoWidth,videoHeight,videoFps) {
	this.src = src;
	this.videoFps = videoFps;
	this.totalFps = Math.round(videoFps * duration)
	this.fps = videoFps * snapSpeed;
	this.duration = duration;
	this.snapSpeed = snapSpeed;
	this.videoWidth = videoWidth;
	this.videoHeight = videoHeight;
	this.snapSpeed = snapSpeed;
	this.shadowCanvas,this.interval,this.shadowContext,this.video,this.videoPlaying,this.frame,this.now,this.delta,this.then;
    this.counter=0;
    this.textures = [];
	this.dispatcher = new Dispatcher();
};


videoSnap.prototype = {

	constructor : videoSnap,

	/*--------------------------------------------------
		INITIALIZER
	--------------------------------------------------*/
	
	init:function(){
		this.initArray();
		this.initFps();
        this.initShadowCanvas();
        this.initShadowVideo();
	},

	/*--------------------------------------------------
		SUPPOSED PUBLIC METHODS
	--------------------------------------------------*/
	

	
	/*--------------------------------------------------*/


	/*--------------------------------------------------
		EVENT HANDLERS
	--------------------------------------------------*/
	onVideoEnded : function(){
		window.cancelAnimationFrame(this.loop);
		//alert(this.textures.length)
		console.log(this.textures.length)
		//this.createImages();
		this.dispatcher.dispatch("VIDEO_SNAP_COMPLETE");

		//this.dispose();
		//document.body.appendChild(this.shadowCanvas);
		//this.shadowContext.fillRect(0, 0, this.videoWidth, this.videoHeight);
		//this.shadowContext.putImageData(this.textures[20], 0, 0);
		//console.log(this.textures.length)
	},
	
	onVideoCanPlay : function (){
		this.video.playbackRate = this.snapSpeed;
		this.video.play();
		this.render();
	},

	/*--------------------------------------------------*/

	

	/*---------------------------------------------------
		FUNCTIONS 
	----------------------------------------------------*/
	initArray : function(){
		var totalFps = this.duration * this.videoFps;
		for(var i=0;i<totalFps;i++){
			this.textures.push(null);
		}
	},

	initFps : function() {
		this.now = 0;
        this.then = Date.now();
        this.interval = 1000/this.fps;
        this.delta = 0;
	},

	initShadowCanvas : function() {
		this.shadowCanvas = document.createElement('canvas');
        this.shadowCanvas.width  = this.videoWidth;
        this.shadowCanvas.height = this.videoHeight;
       	this.shadowContext = this.shadowCanvas.getContext('2d');
	},

	initShadowVideo : function() {
		this.video = document.createElement("video");
		this.video.onended = this.onVideoEnded.bind(this);
		this.video.oncanplay = this.onVideoCanPlay.bind(this);
		var source = document.createElement("source");
		source.type = "video/mp4";
		source.src = this.src;
		this.video.appendChild(source);
	},

	takeSnap : function(fps){
		this.shadowContext.fillRect(0, 0, this.videoWidth, this.videoHeight);
        this.shadowContext.drawImage(this.video, 0, 0, this.videoWidth, this.videoHeight);
        var data = this.shadowContext.getImageData( 0, 0, this.videoWidth, this.videoHeight).data;

		var pixels = new Uint8Array(2097152);
		for(var i = 0; i < pixels.length; i++){
			pixels[i] = data[i]
		}

		this.textures[fps] = pixels

        this.dispatcher.dispatch("VIDEO_SNAP_PROGRESS",fps/this.totalFps)
        this.counter++;
    },

	createImages : function(){
		var neo= []
		for(var i =0;i<this.textures.length;i++){
			var image = new Image();
			this.shadowContext.putImageData(this.textures[i],0,0);
			image.src = this.shadowCanvas.toDataURL("image/png");
			neo.push(image);
		}
		this.textures = neo;
	},

	render : function(){
 		this.now = Date.now();
		this.delta = this.now - this.then;
        if (this.delta > this.interval) {

            this.takeSnap(Math.round(this.video.currentTime * 24));
            this.then = this.now - (this.delta % this.interval);
        }
        this.loop = window.requestAnimationFrame(this.render.bind(this));		
	},

	dispose : function(){
		this.video.src = "";
		this.video.load();
		this.video = this.shadowContext = this.shadowCanvas = null;
	}

	/*--------------------------------------------------*/
};

Function.prototype.bind = function(scope) {
	var _function = this;

	return function() {
		return _function.apply(scope, arguments);
	};

};
