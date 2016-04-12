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
    },

    /*---------------------------------------------------
		GETTERS
	--------------------------------------------------*/

    /*---------------------------------------------------
		EVENT HANDLERS
	--------------------------------------------------*/
	
	intro:function(){
		this.dispatcher.dispatch("INTRO_DONE");
	},

	updateProgress:function(prog){
		$(this.view).find("info-progress").html(prog);
	},

    show:function(){

    },

    hide:function(){
    	this.view.style.display="none";
    }
};
