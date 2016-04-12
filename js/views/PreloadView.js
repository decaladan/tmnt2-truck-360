PreloadView = function() {
	/*---------------------------------------------------
		VARIABLES
	--------------------------------------------------*/
  	this.view = document.getElementById("preloader");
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
		this.calbackIntroDone();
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
