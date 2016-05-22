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
			if(Detectizr.device.type != "desktop") this.view.dispatcher.addEventlistener("OUTRO_DONE_EVENT",this.onOutroDone.bind(this));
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
		if(clone) return this.preload._loadedResults["" + id].cloneNode(true);
		else{
			return this.preload._loadedResults["" + id];
		}
	},

	/*---------------------------------------------------
		EVENT HANDLERS
	--------------------------------------------------*/
	onSnapFinished : function() {
		this.textures = this.videoSnap.textures;
		console.log(this.textures)
		this.view.outro();
		this.dispatcher.dispatch("COMPLETE_EVENT");
	},
	
	onSnapProgress : function(event,data){
		if(this.view){
			this.view.updateProgress(data * 100);
		}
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
			if(Detectizr.device.type != "desktop") this.view.updateProgress(this.preload.progress * 100);
		}
	},

	onComplete:function(){
		if(this.view && !this.error){
			if(Detectizr.device.type != "desktop") this.view.outro();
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
		if(Detectizr.device.type === "desktop") this.startSnap()
	},
	
	startSnap : function(){
		this.videoSnap = new videoSnap("vid/360.mp4",30.05,2,1024,512,24);
        this.videoSnap.dispatcher.addEventlistener("VIDEO_SNAP_COMPLETE",this.onSnapFinished.bind(this));
        this.videoSnap.dispatcher.addEventlistener("VIDEO_SNAP_PROGRESS",this.onSnapProgress.bind(this));
        this.videoSnap.init();
	},

	bindEvents:function(){
		this.preload.on("progress", this.onProgress.bind(this));
		this.preload.on("complete",this.onComplete.bind(this));
		this.preload.on("error", this.handleFileError.bind(this));
	},

	/*---------------------------------------------------*/

};
