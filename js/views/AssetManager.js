AssetManager = function(manifest,callback) {
	/*---------------------------------------------------
		VARIABLES
	--------------------------------------------------*/
	this.manifest = manifest;
	this.preload = new createjs.LoadQueue(true);
	this.completeCallback = callback;
	this.maxConections = 1;

};

AssetManager.prototype = {
    
	constructor: AssetManager,

    /*---------------------------------------------------
		INITIALIZER
	--------------------------------------------------*/
	
	init:function(){
		this.preload.loadManifest(this.manifest);
		this.bindEvents();
		this.preload.setMaxConnections(this.maxConections);
	},

	/*---------------------------------------------------
		GETTERS
	--------------------------------------------------*/

	getAsset:function(id){
		return this.preload._loadedResults[""+id];
    },

	/*---------------------------------------------------
		EVENT HANDLERS
	--------------------------------------------------*/

  	onProgress:function(){
		console.log(this.preload.progress);
	},

	onComplete:function(){
		this.unbindEvents();
		this.completeCallback();
	},
	
	handleFileError:function(){

	},

	/*---------------------------------------------------*/
	
	bindEvents:function(){
		this.preload.on("progress", this.onProgress.bind(this));
		this.preload.on("complete",this.onComplete.bind(this));
		this.preload.on("error", this.handleFileError.bind(this));
	},

	unbindEvents:function(){
		this.preload.off("progress", this.onProgress.bind(this));
		this.preload.off("complete",this.onComplete.bind(this));
		this.preload.off("error", this.handleFileError.bind(this));
	},


};
