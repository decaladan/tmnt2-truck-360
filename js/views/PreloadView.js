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
		EVENT HANDLERS
	--------------------------------------------------*/
	onTabTostart:function(event){
		this.outro();
	},
	/*--------------------------------------------------*/
	
	intro:function(){
		this.dispatcher.dispatch("INTRO_DONE_EVENT");
	},

	updateProgress:function(prog){
		$(this.view).find("info-progress").html(prog);
	},
	
	bindEvents:function(){
		document.getElementById("tabToStart").addEventListener("click",this.onTabTostart.bind(this));
	},	
    
    show:function(){

    },

    hide:function(){
    	if(Detectizr.device.type == "desktop"){
    		this.outro();
    	}else{
    		document.getElementById("tabToStart").style.display = "block";
    	}
    },

    outro:function(){
		this.view.style.display = "none";
		this.dispatcher.dispatch("OUTRO_DONE_EVENT");
	}
};
