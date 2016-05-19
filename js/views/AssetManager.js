AssetManager = function(manifest) {
	/*---------------------------------------------------
		VARIABLES
	--------------------------------------------------*/
	this.manifest = manifest;
	this.preload = new createjs.LoadQueue(true);
	this.maxConections = 6;
	this.view = false;
	this.dispatcher = new Dispatcher();
	this.videoSnap;
};

AssetManager.prototype = {
    
	constructor: AssetManager,

    /*---------------------------------------------------
		INITIALIZER
	--------------------------------------------------*/
	
	init:function(){
		if(this.view){
			this.view = new PreloadView();
			this.view.dispatcher.addEventlistener("INTRO_DONE_EVENT",this.startLoad.bind(this));

			this.videoSnap = new videoSnap("vid/360.mp4",30.05,2,1024,512,24);
            this.videoSnap.dispatcher.addEventlistener("VIDEO_SNAP_COMPLETE",this.onSnapFinished.bind(this));
            this.videoSnap.init();


			//this.view.dispatcher.addEventlistener("OUTRO_DONE_EVENT",this.onOutroDone.bind(this));
			this.view.init();
		}
		else{
			this.startLoad();
		}
	},

	/*---------------------------------------------------
		GETTERS
	--------------------------------------------------*/

	getAsset:function(id,clone,type){
		if(!clone) return this.preload._loadedResults["" + id];
		else{
			return this.preload._loadedResults["" + id].cloneNode();
		}
	},

	/*---------------------------------------------------
		EVENT HANDLERS
	--------------------------------------------------*/
	onSnapFinished : function() {
		this.textures = this.videoSnap.textures;
		console.log(this.textures)
		this.dispatcher.dispatch("COMPLETE_EVENT");
	},

	onOutroDone:function(){
		if( this.error === true){
			return;
		} else {
			this.dispatcher.dispatch("COMPLETE_EVENT");
		}
	},
	
	onProgress:function(){
		if(this.view){
			this.view.updateProgress(this.preload.progress * 100);
		}
	},

	onComplete:function(){
		if(this.view && !this.error){
			this.view.outro();
		}
	},

	handleFileError:function(e){
		this.error = true;
		alert(e.type + "! | " + e.title + " = " + e.data.src);
	},

	/*---------------------------------------------------*/

	startLoad:function(){
		this.preload.loadManifest(this.manifest);
		this.bindEvents();
		this.preload.setMaxConnections(this.maxConections);
	},

	bindEvents:function(){
		this.preload.on("progress", this.onProgress.bind(this));
		this.preload.on("complete",this.onComplete.bind(this));
		this.preload.on("error", this.handleFileError.bind(this));
	},

	/*---------------------------------------------------*/

};
