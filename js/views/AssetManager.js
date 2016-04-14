AssetManager = function(manifest) {
	/*---------------------------------------------------
		VARIABLES
	--------------------------------------------------*/
	this.manifest = manifest;
	this.preload = new createjs.LoadQueue(true);
	this.maxConections = 1;
	this.view = false;
	this.dispatcher = new Dispatcher();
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
			this.view.dispatcher.addEventlistener("OUTRO_DONE_EVENT",this.onOutroDone.bind(this));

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
	onOutroDone:function(){
		this.dispatcher.dispatch("COMPLETE_EVENT");
	},

  	onProgress:function(){
  		if(this.view){
  			this.view.updateProgress(this.preload.progress*100);	
  		} 
  		
	},

	onComplete:function(){
		if(this.view){
  			this.view.hide();
  			this.unbindEvents();	
  		}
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
	
	/*---------------------------------------------------*/

};
