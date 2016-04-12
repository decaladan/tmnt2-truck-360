AssetManager = function(manifest,callback) {
	/*---------------------------------------------------
		VARIABLES
	--------------------------------------------------*/
	this.manifest = manifest;
	this.preload = new createjs.LoadQueue(true);
	this.completeCallback = callback;
	this.maxConections = 1;
	this.view = false;

};

AssetManager.prototype = {
    
	constructor: AssetManager,

    /*---------------------------------------------------
		INITIALIZER
	--------------------------------------------------*/
	
	init:function(){
		if(this.view){
			this.view = new PreloadView();
			this.view.calbackIntroDone = this.startLoad.bind(this);
			this.view.init();
		}
		else{
			this.startLoad();
		}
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
  		if(this.view){
  			this.view.updateProgress(this.preload.progress*100);	
  		} 
  		
	},

	onComplete:function(){
		if(this.view){
  			this.view.hide();	
  		} 
		this.unbindEvents();
		this.completeCallback();
	},
	
	handleFileError:function(){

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

	unbindEvents:function(){
		this.preload.off("progress", this.onProgress.bind(this));
		this.preload.off("complete",this.onComplete.bind(this));
		this.preload.off("error", this.handleFileError.bind(this));
	},


};
