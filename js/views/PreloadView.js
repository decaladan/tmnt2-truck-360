PreloadView = function() {
	/*---------------------------------------------------
		VARIABLES
	--------------------------------------------------*/
  	this.view = document.getElementById("preloader");
  	this.dispatcher = new Dispatcher();
};

PreloadView.prototype = {
    
    constructor : PreloadView,

	/*---------------------------------------------------
		INITIALIZER
	--------------------------------------------------*/
    init:function(){
    	 this.intro();
    	 this.bindEvents();   
    },

    /*---------------------------------------------------
		SUPPOSED PUBLIC METHODS
	--------------------------------------------------*/

	updateProgress:function(prog){
		$(this.view).find("info-progress").html(prog);
	},

    hide:function(){
    	if(Detectizr.device.type == "desktop"){
    		this.outro();
    	}else{
    		document.getElementById("tabToStart").style.display = "block";
    	}
    },

	/*--------------------------------------------------*/

  	/*---------------------------------------------------
		EVENT HANDLERS
	--------------------------------------------------*/

	onTabTostart:function(event){
		this.outro();
	},

	/*--------------------------------------------------*/

	/*---------------------------------------------------
		FUNCTIONS 
	--------------------------------------------------*/

	bindEvents:function(){
		document.getElementById("tabToStart").addEventListener("click",this.onTabTostart.bind(this));
	},

    intro:function(){
		this.dispatcher.dispatch("INTRO_DONE_EVENT");
	},

    outro:function(){
		this.view.style.display = "none";
		this.dispatcher.dispatch("OUTRO_DONE_EVENT");
	}
	/*--------------------------------------------------*/
};
